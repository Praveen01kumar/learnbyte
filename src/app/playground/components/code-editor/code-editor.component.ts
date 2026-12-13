import { CommonModule } from '@angular/common';
import {
  AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, NgZone,
  OnChanges, OnDestroy, Output, SimpleChanges, ViewChild, ViewEncapsulation
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  EDITOR_PADDING_X, EDITOR_PADDING_Y, JS_KEYWORDS, LINE_HEIGHT_RATIO, SCRIPT_SNIPPETS, TS_KEYWORDS, TS_SNIPPETS, WORD_REGEX
} from '../../const/editor.const';
import { DiagnosticSeverity, EditorLanguage, EditorTheme } from '../../enums/playground.enums';
import { IDiagnostic } from '../../interfaces/diagnostic.interface';
import {
  ICompletionItem, ICompletionRequest, ICursorPosition, IEditResult, IEditorSettings, IFindState, IHoverInfo, IRevealRequest,
  ISignatureHint
} from '../../interfaces/editor.interface';
import { TypeScriptWorkerService } from '../../services/typescript-worker.service';
import {
  applySnippet, computeAutoClose, computeBackspacePair, computeDeleteLines, computeDuplicateLines, computeEnter, computeInsertLineBelow,
  computeMoveLines, computeTab, computeToggleComment, findMatchingBracket, indentOf, lineColToPosition, lineEnd, lineStart, positionToLineCol,
  wordRangeAt
} from '../../utils/editor-commands.util';
import { isScriptFile, languageOf } from '../../utils/language.util';
import { escapeHtml, highlightCode } from '../../utils/prism-loader.util';

const COMPLETION_ROWS = 9;

/**
 * A small code editor: a transparent textarea over a Prism-highlighted backdrop.
 * The textarea keeps native selection, IME, accessibility and undo; everything else
 * (gutter, squiggles, completions, hover, find) is drawn around it.
 */
@Component({
  selector: 'pg-code-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './code-editor.component.html',
  styleUrls: ['./code-editor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
})
export class CodeEditorComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() path = '';
  @Input() content = '';
  @Input() active = false;
  @Input() settings!: IEditorSettings;
  @Input() diagnostics: IDiagnostic[] = [];
  @Input() reveal: IRevealRequest | null = null;

  @Output() readonly contentChange = new EventEmitter<string>();
  @Output() readonly cursorChange = new EventEmitter<ICursorPosition>();
  @Output() readonly runRequested = new EventEmitter<void>();
  @Output() readonly formatRequested = new EventEmitter<void>();
  @Output() readonly fontSizeChange = new EventEmitter<number>();

  @ViewChild('scroller', { static: true }) scrollerRef!: ElementRef<HTMLElement>;
  @ViewChild('code', { static: true }) codeRef!: ElementRef<HTMLElement>;
  @ViewChild('ta', { static: true }) taRef!: ElementRef<HTMLTextAreaElement>;
  @ViewChild('hl', { static: true }) hlRef!: ElementRef<HTMLElement>;
  @ViewChild('gutterText', { static: true }) gutterTextRef!: ElementRef<HTMLElement>;
  @ViewChild('decos', { static: true }) decosRef!: ElementRef<HTMLElement>;
  @ViewChild('curLine', { static: true }) curLineRef!: ElementRef<HTMLElement>;
  @ViewChild('gutterCur', { static: true }) gutterCurRef!: ElementRef<HTMLElement>;
  @ViewChild('findInput') findInputRef?: ElementRef<HTMLInputElement>;

  completion: ICompletionRequest = { items: [], index: 0, x: 0, y: 0, visible: false };
  completionDetail = '';
  hover: IHoverInfo | null = null;
  signature: ISignatureHint | null = null;
  signaturePos = { x: 0, y: 0 };
  find: IFindState = { open: false, query: '', replace: '', matchCase: false, regex: false, total: 0, current: 0 };
  showReplace = false;

  private text = '';
  private charWidth = 8.4;
  private lineHeight = 21;
  private language: EditorLanguage = EditorLanguage.Plain;
  private ready = false;
  private matches: number[] = [];
  private matchLength = 0;
  private completionTimer: ReturnType<typeof setTimeout> | null = null;
  private hoverTimer: ReturnType<typeof setTimeout> | null = null;
  private completionToken = 0;
  private renderQueued = false;
  private tabEscapes = false;
  private lastRevealToken = 0;
  private resizeObserver: ResizeObserver | null = null;
  private pendingFocus = false;

  constructor(private readonly cdr: ChangeDetectorRef, private readonly zone: NgZone, private readonly ts: TypeScriptWorkerService) { }

  get textarea(): HTMLTextAreaElement { return this.taRef.nativeElement; }
  get theme(): EditorTheme { return this.settings?.theme ?? EditorTheme.Dark; }
  get lineHeightPx(): number { return this.lineHeight; }
  get findLabel(): string {
    if (!this.find.query) { return 'No query'; }
    return this.find.total ? `${this.find.current + 1} of ${this.find.total}` : 'No results';
  }

  ngAfterViewInit(): void {
    this.language = languageOf(this.path);
    this.applyMetrics();
    this.setValue(this.content, true);
    this.ready = true;
    this.zone.runOutsideAngular(() => {
      this.resizeObserver = new ResizeObserver(() => this.layout());
      this.resizeObserver.observe(this.scrollerRef.nativeElement);
    });
    if (this.pendingFocus) { this.focus(); }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.ready) { return; }
    if (changes['path']) { this.language = languageOf(this.path); this.renderNow(); }
    if (changes['settings']) {
      const prev = changes['settings'].previousValue as IEditorSettings | undefined;
      if (!prev || prev.fontSize !== this.settings.fontSize) { this.applyMetrics(); this.renderNow(); }
    }
    if (changes['content'] && this.content !== this.textarea.value) {
      this.setValue(this.content, false);
    }
    if (changes['diagnostics']) { this.drawDecorations(); }
    if (changes['active'] && this.active) {
      requestAnimationFrame(() => { this.layout(); this.focus(); });
    }
    if (changes['reveal'] && this.reveal && this.reveal.path === this.path && this.reveal.token !== this.lastRevealToken) {
      this.lastRevealToken = this.reveal.token;
      this.goTo(this.reveal.line, this.reveal.col);
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    if (this.completionTimer) { clearTimeout(this.completionTimer); }
    if (this.hoverTimer) { clearTimeout(this.hoverTimer); }
  }

  focus(): void {
    if (!this.ready) { this.pendingFocus = true; return; }
    this.textarea.focus({ preventScroll: true });
  }

  goTo(line: number, col: number): void {
    const pos = lineColToPosition(this.text, line, col);
    this.textarea.focus({ preventScroll: true });
    this.textarea.setSelectionRange(pos, pos);
    this.afterCursorMove(true, true);
  }

  /* ------------------------------------------------------------ value and layout */

  private setValue(value: string, initial: boolean): void {
    const ta = this.textarea;
    if (initial) {
      ta.value = value;
    } else {
      const selStart = Math.min(ta.selectionStart, value.length);
      const hadFocus = document.activeElement === ta;
      if (hadFocus) {
        ta.select();
        if (!document.execCommand('insertText', false, value)) { ta.value = value; }
      } else {
        ta.value = value;
      }
      ta.setSelectionRange(selStart, selStart);
    }
    this.text = ta.value;
    this.renderNow();
  }

  private applyMetrics(): void {
    const size = this.settings?.fontSize ?? 14;
    this.lineHeight = Math.round(size * LINE_HEIGHT_RATIO);
    const root = this.scrollerRef.nativeElement.parentElement as HTMLElement;
    root.style.setProperty('--pg-font-size', `${size}px`);
    root.style.setProperty('--pg-line-height', `${this.lineHeight}px`);
    root.style.setProperty('--pg-pad-x', `${EDITOR_PADDING_X}px`);
    root.style.setProperty('--pg-pad-y', `${EDITOR_PADDING_Y}px`);
    const probe = document.createElement('span');
    probe.className = 'pg-probe';
    probe.textContent = 'M'.repeat(40);
    root.appendChild(probe);
    this.charWidth = probe.getBoundingClientRect().width / 40 || size * 0.6;
    root.removeChild(probe);
    this.textarea.style.tabSize = String(this.settings?.tabSize ?? 2);
    this.hlRef.nativeElement.style.tabSize = String(this.settings?.tabSize ?? 2);
  }

  private renderNow(): void {
    this.renderQueued = false;
    const text = this.text;
    this.hlRef.nativeElement.innerHTML = highlightCode(text, this.language) + '\n';
    this.layout();
    this.drawDecorations();
    this.afterCursorMove(false, false);
  }

  private queueRender(): void {
    if (this.renderQueued) { return; }
    this.renderQueued = true;
    requestAnimationFrame(() => { if (this.renderQueued) { this.renderNow(); } });
  }

  private layout(): void {
    const text = this.text;
    let lines = 1;
    let longest = 0;
    let run = 0;
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      if (c === 10) { lines++; if (run > longest) { longest = run; } run = 0; } else { run += c === 9 ? (this.settings?.tabSize ?? 2) : 1; }
    }
    if (run > longest) { longest = run; }
    const scroller = this.scrollerRef.nativeElement;
    const digits = Math.max(2, String(lines).length);
    const gutterWidth = digits * this.charWidth + 28;
    const code = this.codeRef.nativeElement;
    const minWidth = scroller.clientWidth - gutterWidth;
    const width = Math.max(minWidth, longest * this.charWidth + EDITOR_PADDING_X * 2 + 60);
    const height = Math.max(scroller.clientHeight, lines * this.lineHeight + EDITOR_PADDING_Y * 2 + scroller.clientHeight * 0.4);
    code.style.width = `${width}px`;
    code.style.height = `${height}px`;
    const gutter = this.gutterTextRef.nativeElement.parentElement as HTMLElement;
    gutter.style.width = `${gutterWidth}px`;
    gutter.style.height = `${height}px`;
    let nums = '';
    for (let n = 1; n <= lines; n++) { nums += n + '\n'; }
    this.gutterTextRef.nativeElement.textContent = nums;
  }

  /* ------------------------------------------------------------ events */

  onInput(event: Event): void {
    this.text = this.textarea.value;
    this.queueRender();
    this.contentChange.emit(this.text);
    const input = event as InputEvent;
    const typed = input.inputType === 'insertText' ? input.data ?? '' : '';
    this.afterCursorMove(true, false);
    if (typed && /[A-Za-z_$.]/.test(typed)) { this.scheduleCompletions(false); }
    else if (input.inputType === 'insertText' && typed === '(' || typed === ',') { this.scheduleSignature(); }
    else if (this.completion.visible && input.inputType.startsWith('delete')) { this.scheduleCompletions(false); }
    else if (typed && !/[A-Za-z0-9_$]/.test(typed)) { this.closeCompletions(); }
    if (typed === ')' ) { this.signature = null; this.cdr.markForCheck(); }
  }

  onKeyup(event: KeyboardEvent): void {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
      this.afterCursorMove(true, true);
      if (this.signature) { this.scheduleSignature(); }
    }
  }

  onPointerUp(): void {
    this.afterCursorMove(true, false);
    this.closeCompletions();
  }

  onBlur(): void {
    setTimeout(() => { this.closeCompletions(); this.signature = null; this.hover = null; this.cdr.markForCheck(); }, 120);
  }

  onScroll(): void {
    if (this.completion.visible || this.hover) { this.closeCompletions(); this.hover = null; this.cdr.markForCheck(); }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.isComposing) { return; }
    const ta = this.textarea;
    const s = ta.selectionStart;
    const e = ta.selectionEnd;
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key;
    this.hover = null;

    if (this.completion.visible && this.handleCompletionKey(event)) { return; }

    if (key === 'Escape') {
      if (this.find.open) { this.closeFind(); event.preventDefault(); return; }
      if (this.signature) { this.signature = null; this.cdr.markForCheck(); }
      this.tabEscapes = true;
      return;
    }
    if (key !== 'Tab') { this.tabEscapes = false; }

    if (mod && key === 'Enter') { event.preventDefault(); this.runRequested.emit(); return; }
    if (key === 'F5' && !event.shiftKey) { event.preventDefault(); this.runRequested.emit(); return; }
    if (mod && key.toLowerCase() === 's') { event.preventDefault(); return; }
    if (mod && key === ' ') { event.preventDefault(); this.scheduleCompletions(true); return; }
    if (mod && (key.toLowerCase() === 'f' || key.toLowerCase() === 'h') && !event.shiftKey) { event.preventDefault(); this.openFind(key.toLowerCase() === 'h'); return; }
    if (event.altKey && event.shiftKey && key.toLowerCase() === 'f') { event.preventDefault(); this.formatRequested.emit(); return; }
    if (mod && (key === '=' || key === '+')) { event.preventDefault(); this.fontSizeChange.emit((this.settings?.fontSize ?? 14) + 1); return; }
    if (mod && key === '-') { event.preventDefault(); this.fontSizeChange.emit((this.settings?.fontSize ?? 14) - 1); return; }
    if (mod && key === '/') { event.preventDefault(); this.applyEdit(computeToggleComment(this.text, s, e, this.language)); return; }
    if (mod && event.shiftKey && key.toLowerCase() === 'k') { event.preventDefault(); this.applyEdit(computeDeleteLines(this.text, s, e)); return; }
    if (mod && key === ']') { event.preventDefault(); this.applyEdit(computeTab(this.text, s, e, false, this.tabString()) ?? null); return; }
    if (mod && key === '[') { event.preventDefault(); this.applyEdit(computeTab(this.text, s, e, true, this.tabString())); return; }
    if (mod && key.toLowerCase() === 'l') { event.preventDefault(); ta.setSelectionRange(lineStart(this.text, s), Math.min(this.text.length, lineEnd(this.text, e) + 1)); this.afterCursorMove(false, false); return; }
    if (event.altKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
      event.preventDefault();
      this.applyEdit(event.shiftKey ? computeDuplicateLines(this.text, s, e, key === 'ArrowUp') : computeMoveLines(this.text, s, e, key === 'ArrowDown'));
      return;
    }
    if (mod && event.shiftKey && key === 'Enter') { event.preventDefault(); this.applyEdit(computeInsertLineBelow(this.text, s, this.tabString())); return; }

    if (key === 'Tab' && !mod && !event.altKey) {
      if (this.tabEscapes) { this.tabEscapes = false; return; }
      event.preventDefault();
      this.applyEdit(computeTab(this.text, s, e, event.shiftKey, this.tabString()));
      return;
    }
    if (key === 'Enter' && !mod && !event.altKey) {
      event.preventDefault();
      this.applyEdit(computeEnter(this.text, s, e, this.tabString()));
      this.closeCompletions();
      return;
    }
    if (key === 'Backspace' && !mod && !event.altKey && this.settings?.autoClosePairs) {
      const edit = computeBackspacePair(this.text, s, e);
      if (edit) { event.preventDefault(); this.applyEdit(edit); return; }
    }
    if (key.length === 1 && !mod && !event.altKey && this.settings?.autoClosePairs && this.language !== EditorLanguage.Plain) {
      const edit = computeAutoClose(this.text, s, e, key);
      if (edit) {
        event.preventDefault();
        if (edit.insert === '') { ta.setSelectionRange(edit.selStart, edit.selEnd); this.afterCursorMove(true, false); } else { this.applyEdit(edit); }
        if (key === '(') { this.scheduleSignature(); }
      }
    }
  }

  private tabString(): string { return ' '.repeat(this.settings?.tabSize ?? 2); }

  private applyEdit(edit: IEditResult | null): void {
    if (!edit) { return; }
    const ta = this.textarea;
    ta.focus({ preventScroll: true });
    ta.setSelectionRange(edit.from, edit.to);
    let done = false;
    if (edit.insert === '' && edit.from !== edit.to) { done = document.execCommand('delete'); }
    else if (edit.insert !== '') { done = document.execCommand('insertText', false, edit.insert); }
    if (!done) {
      ta.setRangeText(edit.insert, edit.from, edit.to, 'end');
      this.onInput(new Event('input'));
    }
    ta.setSelectionRange(edit.selStart, edit.selEnd);
    this.afterCursorMove(true, true);
  }

  /* ------------------------------------------------------------ cursor, line highlight, brackets */

  private afterCursorMove(emit: boolean, reveal: boolean): void {
    const ta = this.textarea;
    const pos = ta.selectionStart;
    const { line, col } = positionToLineCol(this.text, pos);
    const top = EDITOR_PADDING_Y + (line - 1) * this.lineHeight;
    const cur = this.curLineRef.nativeElement;
    const focusedSelection = ta.selectionStart !== ta.selectionEnd;
    cur.style.top = `${top}px`;
    cur.style.height = `${this.lineHeight}px`;
    cur.style.display = focusedSelection ? 'none' : 'block';
    const gutterCur = this.gutterCurRef.nativeElement;
    gutterCur.style.top = `${top}px`;
    gutterCur.style.height = `${this.lineHeight}px`;
    this.drawDecorations();
    if (emit) {
      this.cursorChange.emit({ line, col, selected: Math.abs(ta.selectionEnd - ta.selectionStart) });
    }
    if (reveal) { this.revealCaret(line, col); }
  }

  private revealCaret(line: number, col: number): void {
    const scroller = this.scrollerRef.nativeElement;
    const gutterWidth = (this.gutterTextRef.nativeElement.parentElement as HTMLElement).offsetWidth;
    const y = EDITOR_PADDING_Y + (line - 1) * this.lineHeight;
    const x = EDITOR_PADDING_X + (col - 1) * this.charWidth;
    if (y < scroller.scrollTop) { scroller.scrollTop = Math.max(0, y - this.lineHeight); }
    else if (y + this.lineHeight > scroller.scrollTop + scroller.clientHeight) { scroller.scrollTop = y + this.lineHeight * 2 - scroller.clientHeight; }
    const viewLeft = scroller.scrollLeft;
    const viewRight = viewLeft + scroller.clientWidth - gutterWidth;
    if (x < viewLeft + 20) { scroller.scrollLeft = Math.max(0, x - 40); }
    else if (x + 20 > viewRight) { scroller.scrollLeft = x + 60 - (scroller.clientWidth - gutterWidth); }
  }

  /* ------------------------------------------------------------ decorations: squiggles, find, brackets */

  private drawDecorations(): void {
    if (!this.ready) { return; }
    const cw = this.charWidth;
    const lh = this.lineHeight;
    const lines = this.text.split('\n');
    let html = '';
    const box = (cls: string, line: number, col: number, len: number, title = ''): string => {
      const left = EDITOR_PADDING_X + (col - 1) * cw;
      const top = EDITOR_PADDING_Y + (line - 1) * lh;
      return `<i class="${cls}" style="left:${left}px;top:${top}px;width:${Math.max(len, 1) * cw}px;height:${lh}px"${title ? ` title="${escapeHtml(title)}"` : ''}></i>`;
    };
    // search matches
    if (this.find.open && this.matches.length) {
      this.matches.forEach((start, idx) => {
        const lc = positionToLineCol(this.text, start);
        const cls = idx === this.find.current ? 'pg-deco pg-match pg-match-cur' : 'pg-deco pg-match';
        html += box(cls, lc.line, lc.col, this.matchLength);
      });
    }
    // bracket pair
    const ta = this.textarea;
    if (ta.selectionStart === ta.selectionEnd) {
      const match = findMatchingBracket(this.text, ta.selectionStart);
      if (match) {
        [match.open, match.close].forEach(p => { const lc = positionToLineCol(this.text, p); html += box('pg-deco pg-bracket', lc.line, lc.col, 1); });
      }
    }
    // diagnostics
    this.diagnostics.forEach(d => {
      if (d.severity === DiagnosticSeverity.Hint) { return; }
      const lineText = lines[d.line - 1] ?? '';
      const endCol = d.endLine === d.line ? d.endCol : lineText.length + 1;
      const len = Math.max(1, endCol - d.col);
      const cls = d.severity === DiagnosticSeverity.Error ? 'pg-deco pg-sq pg-sq-error' : d.severity === DiagnosticSeverity.Warning ? 'pg-deco pg-sq pg-sq-warn' : 'pg-deco pg-sq pg-sq-info';
      html += box(cls, d.line, d.col, len);
    });
    this.decosRef.nativeElement.innerHTML = html;
  }

  /* ------------------------------------------------------------ find and replace */

  openFind(withReplace: boolean): void {
    const ta = this.textarea;
    const selected = ta.selectionStart !== ta.selectionEnd ? this.text.slice(ta.selectionStart, ta.selectionEnd) : '';
    this.find = { ...this.find, open: true, query: selected && !selected.includes('\n') ? selected : this.find.query };
    this.showReplace = withReplace;
    this.recomputeMatches(true);
    this.cdr.markForCheck();
    setTimeout(() => { this.findInputRef?.nativeElement.focus(); this.findInputRef?.nativeElement.select(); });
  }

  closeFind(): void {
    this.find = { ...this.find, open: false };
    this.matches = [];
    this.drawDecorations();
    this.cdr.markForCheck();
    this.focus();
  }

  onFindQueryChange(value: string): void {
    this.find = { ...this.find, query: value };
    this.recomputeMatches(true);
  }

  toggleFindOption(option: 'matchCase' | 'regex'): void {
    this.find = { ...this.find, [option]: !this.find[option] };
    this.recomputeMatches(true);
  }

  onFindKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') { event.preventDefault(); this.stepMatch(event.shiftKey ? -1 : 1); }
    else if (event.key === 'Escape') { event.preventDefault(); this.closeFind(); }
  }

  stepMatch(direction: 1 | -1): void {
    if (!this.matches.length) { return; }
    const total = this.matches.length;
    const current = (this.find.current + direction + total) % total;
    this.find = { ...this.find, current };
    this.selectMatch(current);
  }

  replaceOne(): void {
    if (!this.matches.length) { return; }
    const start = this.matches[this.find.current];
    const replacement = this.find.regex ? this.text.slice(start, start + this.matchLength).replace(this.buildRegex() as RegExp, this.find.replace) : this.find.replace;
    this.applyEdit({ from: start, to: start + this.matchLength, insert: replacement, selStart: start + replacement.length, selEnd: start + replacement.length });
    this.recomputeMatches(false);
    this.stepMatch(1);
  }

  replaceAll(): void {
    const re = this.buildRegex();
    if (!re || !this.matches.length) { return; }
    const replacement = this.find.replace;
    const next = this.find.regex ? this.text.replace(re, replacement) : this.text.replace(re, () => replacement);
    const ta = this.textarea;
    ta.focus({ preventScroll: true });
    ta.select();
    if (!document.execCommand('insertText', false, next)) { ta.value = next; this.onInput(new Event('input')); }
    this.recomputeMatches(false);
  }

  private buildRegex(): RegExp | null {
    if (!this.find.query) { return null; }
    try {
      const source = this.find.regex ? this.find.query : this.find.query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(source, this.find.matchCase ? 'g' : 'gi');
    } catch {
      return null;
    }
  }

  private recomputeMatches(jump: boolean): void {
    const re = this.buildRegex();
    const found: number[] = [];
    this.matchLength = 0;
    if (re) {
      let m: RegExpExecArray | null;
      while ((m = re.exec(this.text)) !== null && found.length < 2000) {
        if (m[0].length === 0) { re.lastIndex++; continue; }
        found.push(m.index);
        this.matchLength = m[0].length;
      }
    }
    this.matches = found;
    const caret = this.textarea.selectionStart;
    let current = found.findIndex(p => p >= caret);
    if (current === -1) { current = 0; }
    this.find = { ...this.find, total: found.length, current: found.length ? current : 0 };
    this.drawDecorations();
    if (jump && found.length) { this.selectMatch(current, false); }
    this.cdr.markForCheck();
  }

  private selectMatch(index: number, focusEditor = false): void {
    const start = this.matches[index];
    if (start === undefined) { return; }
    const ta = this.textarea;
    ta.setSelectionRange(start, start + this.matchLength);
    const { line, col } = positionToLineCol(this.text, start);
    this.revealCaret(line, col);
    this.drawDecorations();
    if (focusEditor) { ta.focus({ preventScroll: true }); }
    this.cdr.markForCheck();
  }

  /* ------------------------------------------------------------ completions */

  private scheduleCompletions(explicit: boolean): void {
    if (this.completionTimer) { clearTimeout(this.completionTimer); }
    this.completionTimer = setTimeout(() => void this.showCompletions(explicit), explicit ? 0 : 90);
  }

  private async showCompletions(explicit: boolean): Promise<void> {
    const ta = this.textarea;
    if (ta.selectionStart !== ta.selectionEnd) { return; }
    const pos = ta.selectionStart;
    const token = ++this.completionToken;
    const word = wordRangeAt(this.text, pos);
    const prefix = this.text.slice(word.start, pos);
    const afterDot = this.text[word.start - 1] === '.';
    if (!explicit && prefix.length === 0 && !afterDot) { this.closeCompletions(); return; }
    const items = await this.collectCompletions(prefix, pos, afterDot);
    if (token !== this.completionToken || ta.selectionStart !== pos) { return; }
    if (!items.length || (items.length === 1 && items[0].insertText === prefix)) { this.closeCompletions(); return; }
    const caret = this.caretPixel(pos);
    this.completion = { items, index: 0, x: caret.x, y: caret.y, visible: true };
    this.completionDetail = '';
    this.cdr.markForCheck();
    void this.loadCompletionDetail();
  }

  private async collectCompletions(prefix: string, pos: number, afterDot: boolean): Promise<ICompletionItem[]> {
    const lower = prefix.toLowerCase();
    const result: ICompletionItem[] = [];
    const seen = new Set<string>();
    const push = (item: ICompletionItem): void => { if (!seen.has(item.label)) { seen.add(item.label); result.push(item); } };
    const matches = (label: string): boolean => {
      if (!lower) { return true; }
      const l = label.toLowerCase();
      if (l.startsWith(lower)) { return true; }
      // loose "camel hump" style match: every typed letter appears in order
      let idx = 0;
      for (const ch of l) { if (ch === lower[idx]) { idx++; if (idx === lower.length) { return true; } } }
      return false;
    };
    if (isScriptFile(this.path) && this.ts.isReady) {
      const res = await this.ts.completions(this.path, pos);
      res.items.filter(i => matches(i.name)).forEach(i => push({
        label: i.name, kind: i.kind, insertText: i.insertText ?? i.name, detail: i.kind,
        sortKey: `${i.name.toLowerCase().startsWith(lower) ? '0' : '1'}${i.sortText}${i.name}`,
        replaceStart: i.replaceStart, replaceLength: i.replaceLength, deprecated: i.deprecated
      }));
    } else if (isScriptFile(this.path)) {
      const keywords = this.language === EditorLanguage.TypeScript ? [...JS_KEYWORDS, ...TS_KEYWORDS] : JS_KEYWORDS;
      keywords.filter(matches).forEach(k => push({ label: k, kind: 'keyword', insertText: k, sortKey: `2${k}` }));
    }
    if (!afterDot && isScriptFile(this.path)) {
      const snippets = this.language === EditorLanguage.TypeScript ? [...SCRIPT_SNIPPETS, ...TS_SNIPPETS] : SCRIPT_SNIPPETS;
      snippets.filter(s => lower && s.label.startsWith(lower)).forEach(s => push({ label: s.label, kind: 'snippet', insertText: s.body, detail: s.detail, sortKey: `0~${s.label}` }));
    }
    if (!afterDot) {
      const words = new Set<string>();
      const re = /[A-Za-z_$][A-Za-z0-9_$]{2,}/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(this.text)) !== null && words.size < 400) { if (m[0] !== prefix) { words.add(m[0]); } }
      words.forEach(w => { if (lower && matches(w)) { push({ label: w, kind: 'word', insertText: w, sortKey: `3${w}` }); } });
    }
    return result.sort((a, b) => a.sortKey.localeCompare(b.sortKey)).slice(0, 60);
  }

  private async loadCompletionDetail(): Promise<void> {
    const item = this.completion.items[this.completion.index];
    if (!item || !this.completion.visible) { this.completionDetail = ''; return; }
    if (item.kind === 'snippet') { this.completionDetail = item.detail ?? ''; this.cdr.markForCheck(); return; }
    if (!isScriptFile(this.path) || item.kind === 'word' || item.kind === 'keyword') { this.completionDetail = ''; this.cdr.markForCheck(); return; }
    const index = this.completion.index;
    const detail = await this.ts.completionDetail(this.path, this.textarea.selectionStart, item.label);
    if (index !== this.completion.index) { return; }
    this.completionDetail = detail ? detail.signature + (detail.documentation ? `\n\n${detail.documentation}` : '') : '';
    this.cdr.markForCheck();
  }

  private handleCompletionKey(event: KeyboardEvent): boolean {
    const c = this.completion;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const n = c.items.length;
      this.completion = { ...c, index: (c.index + (event.key === 'ArrowDown' ? 1 : -1) + n) % n };
      this.cdr.markForCheck();
      this.scrollCompletionIntoView();
      void this.loadCompletionDetail();
      return true;
    }
    if ((event.key === 'Enter' || event.key === 'Tab') && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      event.preventDefault();
      this.acceptCompletion(c.index);
      return true;
    }
    if (event.key === 'Escape') { event.preventDefault(); this.closeCompletions(); return true; }
    return false;
  }

  acceptCompletion(index: number): void {
    const item = this.completion.items[index];
    if (!item) { return; }
    const ta = this.textarea;
    const pos = ta.selectionStart;
    const word = wordRangeAt(this.text, pos);
    const from = item.replaceStart !== undefined ? item.replaceStart : word.start;
    const to = item.replaceLength !== undefined && item.replaceStart !== undefined ? item.replaceStart + item.replaceLength : Math.max(pos, word.end > pos && item.kind !== 'snippet' ? word.end : pos);
    let insert = item.insertText;
    let caretOffset = insert.length;
    if (item.kind === 'snippet') {
      const indent = indentOf(this.text.slice(lineStart(this.text, from), from));
      const tab = this.tabString();
      const snippet = applySnippet(item.insertText.replace(/\n/g, '\n' + indent).replace(/ {2}/g, tab));
      insert = snippet.text;
      caretOffset = snippet.caret;
    }
    this.closeCompletions();
    this.applyEdit({ from, to, insert, selStart: from + caretOffset, selEnd: from + caretOffset });
  }

  pickCompletion(event: MouseEvent, index: number): void {
    event.preventDefault();
    this.acceptCompletion(index);
  }

  closeCompletions(): void {
    if (this.completionTimer) { clearTimeout(this.completionTimer); this.completionTimer = null; }
    this.completionToken++;
    if (this.completion.visible) {
      this.completion = { ...this.completion, visible: false };
      this.cdr.markForCheck();
    }
  }

  trackItem(_: number, item: ICompletionItem): string { return item.label + item.kind; }

  private scrollCompletionIntoView(): void {
    setTimeout(() => {
      const list = document.querySelector('.pg-completion.pg-open .pg-comp-list');
      const active = list?.querySelector('.pg-active');
      if (list && active) {
        const el = active as HTMLElement;
        const l = list as HTMLElement;
        if (el.offsetTop < l.scrollTop) { l.scrollTop = el.offsetTop; }
        else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) { l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight; }
      }
    });
  }

  get completionRows(): number { return COMPLETION_ROWS; }

  kindGlyph(kind: string): string {
    switch (kind) {
      case 'function': case 'method': case 'local function': return 'ƒ';
      case 'class': return 'C';
      case 'interface': return 'I';
      case 'enum': case 'enum member': return 'E';
      case 'module': case 'external module name': return 'M';
      case 'property': case 'getter': case 'setter': return 'p';
      case 'var': case 'let': case 'const': case 'local var': case 'parameter': return 'v';
      case 'type': case 'type parameter': case 'alias': return 'T';
      case 'keyword': return 'k';
      case 'snippet': return '▸';
      case 'word': return 'a';
      default: return '•';
    }
  }

  /* ------------------------------------------------------------ signature help and hover */

  private scheduleSignature(): void {
    if (!isScriptFile(this.path) || !this.ts.isReady) { return; }
    setTimeout(async () => {
      const pos = this.textarea.selectionStart;
      const sig = await this.ts.signature(this.path, pos);
      if (pos !== this.textarea.selectionStart) { return; }
      if (!sig) { this.signature = null; this.cdr.markForCheck(); return; }
      const caret = this.caretPixel(pos);
      this.signature = { prefix: sig.prefix, suffix: sig.suffix, separator: sig.separator, params: sig.params, activeParam: sig.activeParam, documentation: sig.documentation };
      this.signaturePos = { x: caret.x, y: caret.y - this.lineHeight * 2.2 };
      this.cdr.markForCheck();
    }, 30);
  }

  onMouseMove(event: MouseEvent): void {
    if (this.hoverTimer) { clearTimeout(this.hoverTimer); }
    const { clientX, clientY } = event;
    this.hoverTimer = setTimeout(() => void this.showHover(clientX, clientY), 380);
  }

  onMouseLeave(): void {
    if (this.hoverTimer) { clearTimeout(this.hoverTimer); }
    if (this.hover) { this.hover = null; this.cdr.markForCheck(); }
  }

  private async showHover(clientX: number, clientY: number): Promise<void> {
    const code = this.codeRef.nativeElement.getBoundingClientRect();
    const col = Math.round((clientX - code.left - EDITOR_PADDING_X) / this.charWidth - 0.5) + 1;
    const line = Math.floor((clientY - code.top - EDITOR_PADDING_Y) / this.lineHeight) + 1;
    if (line < 1 || col < 1) { return; }
    const lineText = this.text.split('\n')[line - 1];
    if (lineText === undefined || col > lineText.length) { if (this.hover) { this.hover = null; this.cdr.markForCheck(); } return; }
    const root = (this.scrollerRef.nativeElement.parentElement as HTMLElement).getBoundingClientRect();
    const x = Math.min(clientX - root.left + 8, Math.max(0, root.width - 380));
    const y = clientY - root.top + 16;
    const hits = this.diagnostics.filter(d => d.severity !== DiagnosticSeverity.Hint && (line > d.line || (line === d.line && col >= d.col)) && (line < d.endLine || (line === d.endLine && col < d.endCol) || (d.endLine !== d.line && line === d.line)));
    if (hits.length) {
      this.hover = { text: hits.map(h => `${h.message}${h.code ? `  (TS${h.code})` : ''}`).join('\n\n'), documentation: '', x, y, isDiagnostic: true };
      this.cdr.markForCheck();
      return;
    }
    if (!isScriptFile(this.path) || !this.ts.isReady || !WORD_REGEX.test(lineText[col - 1] ?? '')) {
      if (this.hover) { this.hover = null; this.cdr.markForCheck(); }
      return;
    }
    const pos = lineColToPosition(this.text, line, col);
    const info = await this.ts.quickInfo(this.path, pos);
    this.hover = info ? { text: info.text, documentation: info.documentation, x, y, isDiagnostic: false } : null;
    this.cdr.markForCheck();
  }

  private caretPixel(pos: number): { x: number; y: number } {
    const { line, col } = positionToLineCol(this.text, pos);
    const root = (this.scrollerRef.nativeElement.parentElement as HTMLElement).getBoundingClientRect();
    const code = this.codeRef.nativeElement.getBoundingClientRect();
    const x = code.left - root.left + EDITOR_PADDING_X + (col - 1) * this.charWidth;
    const y = code.top - root.top + EDITOR_PADDING_Y + line * this.lineHeight;
    const maxX = Math.max(0, root.width - 340);
    return { x: Math.min(x, maxX), y: Math.min(y, Math.max(0, root.height - COMPLETION_ROWS * this.lineHeight - 40)) };
  }
}
