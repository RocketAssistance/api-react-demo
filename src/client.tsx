import './client.css'
import * as React from "react";
import {useCallback, useRef, useState} from 'react'
import type {Coordinates, Order, OrderResponse} from "./types.ts";
import {Autocomplete, GoogleMap, Marker, useJsApiLoader} from "@react-google-maps/api";
import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'

const center = {
    lat: 55.2097748,
    lng: 23.5618201,
};

function getFutureDate(): string {
    const now = new Date();
    now.setDate(now.getDate() + 14); // Adds two weeks
    now.setHours(12, 0);
    return now.toISOString();
}

async function fetchOrder(order: Order): Promise<OrderResponse> {
    const response = await fetch('/api/example', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(order),
    });
    const data = await response.json();
    return data as OrderResponse;
}

function Widget() {
    const {isLoaded} = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_API_KEY,
        libraries: ['places'],
    });

    const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
    const [address, setAddress] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

    const onPlaceChanged = () => {
        if (autocompleteRef.current !== null) {
            const place = autocompleteRef.current.getPlace();
            const location = place.geometry?.location;

            if (location) {
                const newCoords = {lat: location.lat(), lng: location.lng()};
                setCoordinates(newCoords);
                setAddress(place.formatted_address || '');
            }
        }
    };

    const onMapClick = useCallback((e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
            const newCoords = {lat: e.latLng.lat(), lng: e.latLng.lng()};
            setCoordinates(newCoords);
            setAddress(`${newCoords.lat.toFixed(6)}, ${newCoords.lng.toFixed(6)}`);
        }
    }, []);

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        if (!coordinates) return;

        setIsSubmitting(true);
        try {
            await fetchOrder({
                phoneNumber: "+37069397600", // Safe for testing (this is our support number :)
                customerLocale: 'lt',
                shipments: [
                    {
                        route: [
                            {
                                type: "placeholder",
                            },
                            {
                                type: "point",
                                value: coordinates,
                                expectedArrivalAt: getFutureDate(),
                            }
                        ],
                        weight: 4500,
                    }
                ]
            });
        } catch (error) {
            console.error('Submission failed:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isLoaded) return <div>Loading Maps...</div>;

    return (
        <form className={'content'} onSubmit={handleSubmit}>
            <h1>Tow transport</h1>

            <Autocomplete
                onLoad={(ref) => (autocompleteRef.current = ref)}
                onPlaceChanged={onPlaceChanged}>
                <input
                    type="text"
                    placeholder="Search for an address OR click on the map..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    style={{width: '100%', padding: '10px', boxSizing: 'border-box'}}
                />
            </Autocomplete>

            <GoogleMap
                options={{
                    styles: [
                        {
                            featureType: "poi",
                            elementType: "all",
                            stylers: [{visibility: "off"}],
                        },
                    ],
                }}
                mapContainerStyle={{
                    width: '100%',
                    height: '400px'
                }}
                center={coordinates || center}
                zoom={7}
                onClick={onMapClick}>
                {coordinates && <Marker position={coordinates}/>}
            </GoogleMap>

            <button
                type="submit"
                disabled={!coordinates || isSubmitting}>
                {isSubmitting ? 'Sending...' : 'Get price'}
            </button>
        </form>
    );
}

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Widget/>
    </StrictMode>,
);
