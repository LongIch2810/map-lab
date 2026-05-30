# Map Research Demo

Repo này là một demo nghiên cứu các chức năng bản đồ trên nền React, TypeScript và Vite. Trọng tâm hiện tại là thử nghiệm hiển thị bản đồ, lấy vị trí, chuyển tọa độ thành địa chỉ, vẽ tuyến đường và mô phỏng vị trí phương tiện.

## Công nghệ sử dụng

- React 19 + TypeScript
- Vite
- Leaflet
- React Leaflet
- OpenStreetMap tile layer
- Nominatim reverse geocoding API
- OSRM routing API

## Những phần đã nghiên cứu

### 1. Hiển thị bản đồ với OpenStreetMap

Repo đã tích hợp `react-leaflet` để render bản đồ bằng `MapContainer`, `TileLayer`, `Marker`, `Popup`, `Polyline` và `CircleMarker`.

Tile map đang dùng nguồn miễn phí từ OpenStreetMap:

```tsx
url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
```

Phần này nằm trong:

- `src/VehicleRouteMap.tsx`
- `src/VehicleMap.tsx`

### 2. Lấy vị trí hiện tại của người dùng

Component `VehicleMap` đã thử nghiệm Web Geolocation API qua `navigator.geolocation.getCurrentPosition`.

Luồng chính:

- Kiểm tra trình duyệt có hỗ trợ geolocation hay không.
- Lấy `latitude` và `longitude` từ thiết bị.
- Cập nhật marker lên bản đồ.
- Dùng `map.flyTo` để di chuyển camera tới vị trí hiện tại.
- Hiển thị lỗi nếu người dùng từ chối quyền hoặc trình duyệt không hỗ trợ.

File liên quan:

- `src/VehicleMap.tsx`

### 3. Reverse geocoding từ tọa độ sang địa chỉ

Sau khi lấy được vị trí hiện tại, repo gọi Nominatim API của OpenStreetMap để chuyển tọa độ thành địa chỉ dễ đọc.

API đang dùng:

```txt
https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={latitude}&lon={longitude}&addressdetails=1
```

Dữ liệu đã bóc tách gồm:

- Tên địa chỉ đầy đủ (`display_name`)
- Đường
- Khu vực/phường
- Thành phố
- Tỉnh/thành
- Quốc gia

File liên quan:

- `src/VehicleMap.tsx`

### 4. Tính và vẽ tuyến đường bằng OSRM

Component `VehicleRouteMap` đã thử nghiệm gọi OSRM public API để lấy tuyến đường lái xe giữa điểm bắt đầu và điểm kết thúc cố định.

API đang dùng:

```txt
https://router.project-osrm.org/route/v1/driving/{startLng},{startLat};{endLng},{endLat}?overview=full&geometries=geojson
```

Kết quả trả về là GeoJSON coordinates dạng `[lng, lat]`, sau đó được chuyển sang dạng `[lat, lng]` để Leaflet vẽ `Polyline`.

File liên quan:

- `src/VehicleRouteMap.tsx`

### 5. Tự động fit bản đồ theo tuyến đường

Repo đã thử nghiệm `useMap` và `L.latLngBounds(route)` để tự động chỉnh viewport bao trọn tuyến đường sau khi lấy được route.

Luồng xử lý nằm trong helper component `FitBounds`.

File liên quan:

- `src/VehicleRouteMap.tsx`

### 6. Tính khoảng cách tuyến đường

Repo đã thử nghiệm tính tổng chiều dài tuyến đường bằng `distanceTo` của Leaflet.

Cách tính hiện tại:

- Duyệt từng cặp điểm liên tiếp trên polyline.
- Tính khoảng cách theo mét bằng `L.latLng(...).distanceTo(...)`.
- Cộng tổng và đổi sang kilomet.
- Hiển thị khoảng cách trong popup của tuyến đường.

File liên quan:

- `src/VehicleRouteMap.tsx`

### 7. Mô phỏng phương tiện và các điểm giao nhận

Repo đã có các điểm tọa độ cố định để mô phỏng:

- Điểm bắt đầu
- Vị trí phương tiện
- Điểm kết thúc

Vị trí phương tiện được biểu diễn bằng hai `CircleMarker` chồng lên nhau để tạo hiệu ứng vòng ngoài và chấm trung tâm.

File liên quan:

- `src/VehicleRouteMap.tsx`

### 8. Chọn điểm giao hàng bằng click trên bản đồ

Repo đã thử nghiệm `useMapEvents` để lắng nghe sự kiện click trên bản đồ.

Khi người dùng click:

- Lấy `lat` và `lng` từ vị trí click.
- Lưu thành `deliveryPoint`.
- Hiển thị marker và popup tại điểm được chọn.
- Log tọa độ ra console.

File liên quan:

- `src/VehicleRouteMap.tsx`

## Cấu trúc chính

```txt
src/
  App.tsx               Render demo bản đồ tuyến đường
  VehicleRouteMap.tsx   Demo route, vehicle marker, delivery point, distance
  VehicleMap.tsx        Demo geolocation và reverse geocoding
  main.tsx              Entry point của React app
```

Hiện tại `App.tsx` đang render `VehicleRouteMap`:

```tsx
<VehicleRouteMap />
```

Nếu muốn xem demo lấy vị trí hiện tại, có thể đổi sang render `VehicleMap`.

## Cách chạy

Cài dependencies:

```bash
npm install
```

Chạy dev server:

```bash
npm run dev
```

Build production:

```bash
npm run build
```

Kiểm tra lint:

```bash
npm run lint
```

## Lưu ý khi dùng API miễn phí

- OpenStreetMap tile server phù hợp cho demo và nghiên cứu, không nên dùng tải cao trong production.
- Nominatim có chính sách giới hạn request, cần cấu hình user agent/phương án backend proxy khi dùng nghiêm túc.
- OSRM public demo server không có SLA cho production, nên tự host hoặc dùng dịch vụ routing thương mại nếu cần ổn định.

## Hướng phát triển tiếp theo

- Cho phép nhập điểm bắt đầu và điểm kết thúc động.
- Tính route tới điểm giao hàng do người dùng click.
- Thêm trạng thái loading/error cho OSRM và Nominatim.
- Tách API call ra service riêng.
- Thêm custom icon cho xe và marker.
- Nghiên cứu tracking phương tiện realtime qua WebSocket hoặc polling.
- Tối ưu cho mobile và xử lý quyền truy cập vị trí rõ ràng hơn.
