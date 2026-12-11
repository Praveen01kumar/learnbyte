import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';
import { RsideBar } from '../interfaces/interfaces';

@Injectable({
    providedIn: 'root'
})
export class SharedService {
    public rSidebar_Id_Data$: BehaviorSubject<RsideBar[]> = new BehaviorSubject<RsideBar[]>([]);
    /** True while a lesson component renders its own <h1>; the layout then skips its fallback heading. */
    public ownsPageHeading$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
    constructor() { }

}