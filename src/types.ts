export interface Coordinates {
    lat: number;
    lng: number;
}

export type PointType = 'placeholder' | 'point';
export type TotalStatus = 'estimated' | 'reserved';

export interface Point {
    type: PointType,
    value?: Coordinates | null | undefined,
    expectedArrivalAt?: string | null | undefined,
}

export interface Shipment {
    route: Point[]
    weight: number,
}

export interface Order {
    customerLocale: string,
    phoneNumber: string,
    shipments: Shipment[]
}

export interface OrderResponse {
    total: number,
    totalStatus: TotalStatus,
    _links: { "self": { "href": string } }
}
