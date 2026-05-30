import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";

type Location = {
  latitude: number;
  longitude: number;
};

type Address = {
  displayName: string;
  road?: string;
  quarter?: string;
  suburb?: string;
  city?: string;
  state?: string;
  country?: string;
};

const CurrentFlyToLocation = ({ location }: { location: Location | null }) => {
  const map = useMap();
  useEffect(() => {
    if (location) {
      map.flyTo([location.latitude, location.longitude], 16);
    }
  }, [location, map]);
  return null;
};

export default function VehicleMap() {
  const [location, setLocation] = useState<Location | null>(null);
  const [address, setAddress] = useState<Address | null>(null);
  const [error, setError] = useState<string>("");
  const getAddressFromCoords = async (latitude: number, longitude: number) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`;

    const response = await fetch(url);
    const data = await response.json();

    console.log("Nominatim response:", data);

    setAddress({
      displayName: data.display_name,
      road: data.address?.road,
      quarter: data.address?.quarter,
      suburb: data.address?.suburb,
      city: data.address?.city || data.address?.town || data.address?.village,
      state: data.address?.state,
      country: data.address?.country,
    });
  };
  const getLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        setLocation({ latitude, longitude });
        setError("");

        await getAddressFromCoords(latitude, longitude);
      },
      (error) => {
        setError(error.message);
      },
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 60000,
      },
    );
  };
  return (
    <div style={{ height: "100vh", width: "100%" }}>
      <button
        onClick={getLocation}
        style={{
          position: "absolute",
          zIndex: 1000,
          top: 20,
          left: 20,
        }}
      >
        Lấy vị trí của tôi
      </button>

      {address && (
        <div
          style={{
            position: "absolute",
            zIndex: 1000,
            top: 60,
            left: 20,
            background: "white",
            padding: "12px",
            borderRadius: "8px",
            maxWidth: "360px",
          }}
        >
          <b>Vị trí hiện tại:</b>
          <p>{address.displayName}</p>

          <p>
            <b>Đường:</b> {address.road || "Không xác định"}
          </p>
          <p>
            <b>Khu vực:</b> {address.suburb || "Không xác định"}
          </p>
          <p>
            <b>Thành phố:</b> {address.city || "Không xác định"}
          </p>
          <p>
            <b>Quốc gia:</b> {address.country || "Không xác định"}
          </p>
        </div>
      )}

      <MapContainer
        center={
          location
            ? [location.latitude, location.longitude]
            : [10.762622, 106.660172]
        }
        zoom={16}
        style={{ height: "100%", width: "100%" }}
      >
        <CurrentFlyToLocation location={location} />
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {location && (
          <Marker position={[location.latitude, location.longitude]}>
            <Popup>
              <b>Vị trí hiện tại</b>
              <br />
              <b>Đường:</b> {address?.road || "Không xác định"}
              <br />
              <b>Khu vực:</b>{" "}
              {address?.suburb || address?.quarter || "Không xác định"}
              <br />
              <b>Địa chỉ đầy đủ:</b>
              <br />
              {address?.displayName || "Đang lấy địa chỉ..."}
            </Popup>
          </Marker>
        )}
      </MapContainer>
      {error && (
        <div
          style={{
            position: "absolute",
            zIndex: 1000,
            top: 60,
            left: 20,
            backgroundColor: "rgba(255, 0, 0, 0.8)",
            color: "white",
            padding: "10px",
            borderRadius: "5px",
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
}
