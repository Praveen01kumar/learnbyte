import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { HeaderComponent } from 'src/app/shared/components/header/header.component';
import { BottomPanelComponent } from '../components/bottom-panel/bottom-panel.component';
import { CodeEditorComponent } from '../components/code-editor/code-editor.component';
import { EditorTabsComponent } from '../components/editor-tabs/editor-tabs.component';
import { ExplorerComponent } from '../components/explorer/explorer.component';
import { StatusBarComponent } from '../components/status-bar/status-bar.component';
import { ToolbarComponent } from '../components/toolbar/toolbar.component';
import { EditorTheme } from '../enums/playground.enums';
import { IPlaygroundFile } from '../interfaces/template.interface';
import { PlaygroundStore } from '../services/playground-store.service';
import { ICursorPosition } from '../interfaces/editor.interface';

type DragTarget = 'sidebar' | 'panel';

@Component({
  selector: 'app-playground',
  standalone: true,
  imports: [CommonModule, HeaderComponent, ToolbarComponent, ExplorerComponent, EditorTabsComponent, CodeEditorComponent, BottomPanelComponent, StatusBarComponent],
  providers: [PlaygroundStore],
  templateUrl: './playground.component.html',
  styleUrls: ['./playground.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PlaygroundComponent implements OnInit, OnDestroy {
  readonly EditorTheme = EditorTheme;
  toast = '';
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private drag: DragTarget | null = null;
  private dragStart = { x: 0, y: 0, size: 0 };
  private readonly subs = new Subscription();

  constructor(
    public readonly store: PlaygroundStore,
    private readonly route: ActivatedRoute,
    private readonly cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (window.innerWidth < 800 && this.store.settings$.value.sidebarOpen) {
      // the explorer would cover the editor on a phone; start collapsed without changing the saved preference
      this.store.settings$.next({ ...this.store.settings$.value, sidebarOpen: false });
    }
    const q = this.route.snapshot.queryParamMap;
    void this.store.init(q.get('subject'), q.get('template'));
    this.subs.add(this.store.toast$.subscribe(message => this.showToast(message)));
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    if (this.toastTimer) { clearTimeout(this.toastTimer); }
  }

  trackPath(_: number, path: string): string { return path; }

  contentOf(files: IPlaygroundFile[], path: string): string {
    return files.find(f => f.path === path)?.content ?? '';
  }

  onCursor(position: ICursorPosition): void { this.store.setCursor(position); }

  onFontSize(size: number): void { this.store.updateSettings({ fontSize: size }); }

  private showToast(message: string): void {
    this.toast = message;
    this.cdr.markForCheck();
    if (this.toastTimer) { clearTimeout(this.toastTimer); }
    this.toastTimer = setTimeout(() => { this.toast = ''; this.cdr.markForCheck(); }, 2400);
  }

  /* ---------------------------------------------------------------- shortcuts */

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (event.defaultPrevented) { return; }
    if (event.key === 'F5' && event.shiftKey) { event.preventDefault(); this.store.stop(); return; }
    if (event.key === 'F5' || ((event.ctrlKey || event.metaKey) && event.key === 'Enter')) {
      event.preventDefault();
      void this.store.run();
    }
  }

  /* ---------------------------------------------------------------- resizing */

  startDrag(event: PointerEvent, target: DragTarget): void {
    event.preventDefault();
    const s = this.store.settings$.value;
    this.drag = target;
    this.dragStart = { x: event.clientX, y: event.clientY, size: target === 'sidebar' ? s.sidebarWidth : s.panelHeight };
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  }

  @HostListener('window:pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (!this.drag) { return; }
    if (this.drag === 'sidebar') {
      const width = Math.min(520, Math.max(160, this.dragStart.size + event.clientX - this.dragStart.x));
      this.store.updateSettings({ sidebarWidth: width });
    } else {
      const height = Math.min(window.innerHeight - 220, Math.max(90, this.dragStart.size - (event.clientY - this.dragStart.y)));
      this.store.updateSettings({ panelHeight: height });
    }
  }

  @HostListener('window:pointerup')
  endDrag(): void { this.drag = null; }

  nudge(target: DragTarget, event: KeyboardEvent): void {
    const step = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -24 : event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 24 : 0;
    if (!step) { return; }
    event.preventDefault();
    const s = this.store.settings$.value;
    if (target === 'sidebar') { this.store.updateSettings({ sidebarWidth: Math.min(520, Math.max(160, s.sidebarWidth + step)) }); }
    else { this.store.updateSettings({ panelHeight: Math.min(window.innerHeight - 220, Math.max(90, s.panelHeight - step)) }); }
  }
}
