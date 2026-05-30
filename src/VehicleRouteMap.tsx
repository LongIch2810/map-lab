import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  CircleMarker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLngExpression, LatLngTuple } from "leaflet";
import L from "leaflet";

const startPoint: LatLngExpression = [10.762622, 106.660172];
const vehiclePoint: LatLngExpression = [10.768, 106.668];
const endPoint: LatLngExpression = [10.775, 106.682];

type Props = {
  route: LatLngExpression[];
};

function FitBounds({ route }: Props) {
  const map = useMap();

  useEffect(() => {
    if (!route || route.length === 0) return;

    const bounds = L.latLngBounds(route);

    map.fitBounds(bounds);
  }, [route, map]);

  return null;
}

function DeliveryPointSelector() {
  const [deliveryPoint, setDeliveryPoint] = useState<LatLngTuple | null>(null);

  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;

      setDeliveryPoint([lat, lng]);

      console.log("Điểm giao hàng:", {
        lat,
        lng,
      });
    },
  });

  return (
    <>
      {deliveryPoint && (
        <Marker position={deliveryPoint}>
          <Popup>
            <b>Điểm giao hàng</b>
            <br />
            Lat: {deliveryPoint[0]}
            <br />
            Lng: {deliveryPoint[1]}
          </Popup>
        </Marker>
      )}
    </>
  );
}

export default function VehicleRouteMap() {
  const [route, setRoute] = useState<LatLngExpression[]>([]);

  useEffect(() => {
    const getRoute = async () => {
      const startLat = 10.762622;
      const startLng = 106.660172;

      const endLat = 10.775;
      const endLng = 106.682;

      const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;

      const response = await fetch(url);
      const data = await response.json();

      const coordinates = data.routes[0].geometry.coordinates;

      console.log("OSRM response:", data);

      const routeLatLng: LatLngExpression[] = coordinates.map(
        ([lng, lat]: [number, number]) => [lat, lng],
      );

      setRoute(routeLatLng);
    };

    getRoute();
  }, []);

  //Tính khoảng cách của tuyến đường (km)
  const calculateDistanceKm = (route: LatLngExpression[]) => {
    if (!route || route.length < 2) return 0;

    let totalDistance = 0;

    for (let i = 1; i < route.length; i++) {
      const prevPoint = L.latLng(route[i - 1]);
      const currentPoint = L.latLng(route[i]);

      totalDistance += prevPoint.distanceTo(currentPoint); // mét
    }

    return totalDistance / 1000; // đổi sang km
  };

  return (
    <div style={{ height: "100vh", width: "100%" }}>
      <MapContainer
        center={vehiclePoint}
        zoom={14}
        style={{ height: "100%", width: "100%" }}
      >
        <DeliveryPointSelector />
        <FitBounds route={route} />
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={startPoint}>
          <Popup>Điểm bắt đầu</Popup>
        </Marker>

        <CircleMarker
          center={vehiclePoint}
          radius={22}
          pathOptions={{
            color: "#ef4444",
            fillColor: "#ef4444",
            fillOpacity: 0.18,
            weight: 1,
          }}
        />

        <CircleMarker
          center={vehiclePoint}
          radius={10}
          pathOptions={{
            color: "white",
            fillColor: "#ef4444",
            fillOpacity: 1,
            weight: 3,
          }}
        >
          <Popup>
            <b>Phương tiện</b>
            <br />
            Xe tải 01
          </Popup>
        </CircleMarker>

        <Marker position={endPoint}>
          <Popup>Điểm kết thúc</Popup>
        </Marker>

        {route.length > 0 && (
          <Polyline
            positions={route}
            pathOptions={{
              color: "blue",
              weight: 5,
              opacity: 0.8,
            }}
          >
            <Popup>
              Khoảng cách: {calculateDistanceKm(route).toFixed(2)} km
            </Popup>
          </Polyline>
        )}
      </MapContainer>
    </div>
  );
}
