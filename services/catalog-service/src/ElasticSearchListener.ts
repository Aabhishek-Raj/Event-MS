import { EventEmitter } from 'events'

export interface EventPayload {
    event: 'createProduct' | 'updateProduct' | 'deleteProduct'
    data: unknown
} 

export class AppSearchListner extends EventEmitter{
    private static _instance: AppSearchListner

    private eventName: string = 'ELASTIC_SEARCH_EVENT'

    private constructor() {
        super()
    }

    static get instance() {
        return this._instance || (this._instance = new AppSearchListner())
    }

    notify(payload: EventPayload) {
        this.emit(this.eventName, payload)
    }

    listen(instance: any) {
        this.on(this.eventName, (payload: EventPayload) => {
            console.log('Event received: ', payload)
        })
    }
    // static set instance(instance) {
    //     this._instance = instance
    // }
}