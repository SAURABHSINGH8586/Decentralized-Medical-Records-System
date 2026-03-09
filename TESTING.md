# TrackIt Testing Guide

This guide walks you through testing the TrackIt fleet monitoring system end-to-end.

## 🚀 Quick Start

### 1. Start the System

```bash
# Clone/navigate to the project
cd TrackIt

# Copy environment file
cp .env.example .env

# Start all services
docker-compose up --build
```

Wait for all services to be healthy (check with `docker-compose ps`).

### 2. Run Database Migrations

Open a new terminal and run:

```bash
# Run migrations for each service
docker-compose exec auth-service npx prisma migrate deploy
docker-compose exec vehicle-service npx prisma migrate deploy
docker-compose exec telemetry-service npx prisma migrate deploy
docker-compose exec alert-service npx prisma migrate deploy
```

## 📝 Step-by-Step Testing

### Step 1: Create Admin User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@trackit.com",
    "password": "password123",
    "role": "ADMIN"
  }'
```

**Expected Response:**
```json
{
  "user": {
    "id": "...",
    "email": "admin@trackit.com",
    "role": "ADMIN"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Save the token** - you'll need it for subsequent requests:
```bash
export ADMIN_TOKEN="<your-token-here>"
```

### Step 2: Login as Admin

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@trackit.com",
    "password": "password123"
  }'
```

### Step 3: Create a Driver User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "email": "driver@trackit.com",
    "password": "password123",
    "role": "DRIVER",
    "name": "John Driver",
    "phone": "+1234567890",
    "licenseNumber": "DL123456"
  }'
```

**Save the driver user ID** from the response:
```bash
export DRIVER_ID="<driver-user-id>"
```

### Step 4: Create a Vehicle

```bash
curl -X POST http://localhost:3000/api/vehicles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "plateNumber": "ABC-1234",
    "model": "Camry",
    "manufacturer": "Toyota",
    "year": 2023,
    "status": "ACTIVE"
  }'
```

**Save the vehicle ID**:
```bash
export VEHICLE_ID="<vehicle-id>"
```

### Step 5: Assign Driver to Vehicle

```bash
curl -X POST http://localhost:3000/api/vehicles/$VEHICLE_ID/assign \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d "{
    \"driverId\": \"$DRIVER_ID\"
  }"
```

### Step 6: Login as Driver

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "driver@trackit.com",
    "password": "password123"
  }'
```

**Save the driver token**:
```bash
export DRIVER_TOKEN="<driver-token-here>"
```

### Step 7: Send Telemetry Data (as Driver)

```bash
curl -X POST http://localhost:3000/api/telemetry/ingest \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{
    "latitude": 40.7128,
    "longitude": -74.0060,
    "speed": 65.5,
    "engineStatus": "ON",
    "heading": 180
  }'
```

**Send multiple telemetry updates** to simulate movement:

```bash
# Update 1: Moving north
curl -X POST http://localhost:3000/api/telemetry/ingest \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{
    "latitude": 40.7130,
    "longitude": -74.0060,
    "speed": 70.0,
    "engineStatus": "ON",
    "heading": 0
  }'

# Update 2: Moving east
curl -X POST http://localhost:3000/api/telemetry/ingest \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{
    "latitude": 40.7130,
    "longitude": -74.0055,
    "speed": 55.0,
    "engineStatus": "ON",
    "heading": 90
  }'
```

### Step 8: View Vehicles (as Admin)

```bash
curl -X GET http://localhost:3000/api/vehicles \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

You should see the vehicle with latest telemetry data.

### Step 9: Create a Geofence

```bash
curl -X POST http://localhost:3000/api/alerts/geofences \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "name": "NYC Downtown",
    "centerLat": 40.7128,
    "centerLng": -74.0060,
    "radiusMeters": 1000,
    "active": true
  }'
```

**Save the geofence ID**:
```bash
export GEOFENCE_ID="<geofence-id>"
```

### Step 10: Send Telemetry Outside Geofence (Trigger Alert)

```bash
# Send telemetry far from geofence center (should trigger exit alert)
curl -X POST http://localhost:3000/api/telemetry/ingest \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -d '{
    "latitude": 40.7500,
    "longitude": -74.0000,
    "speed": 60.0,
    "engineStatus": "ON",
    "heading": 45
  }'
```

Wait a few seconds for the alert service to process the event.

### Step 11: Check Alerts

```bash
curl -X GET "http://localhost:3000/api/alerts/alerts?resolved=false" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

You should see alerts generated for geofence violations.

### Step 12: Test Frontend

1. **Open browser**: http://localhost
2. **Login as Admin**:
   - Email: `admin@trackit.com`
   - Password: `password123`
3. **Verify Dashboard**:
   - See vehicle on map
   - View vehicle list with speed/status
   - See alerts panel

4. **Test Real-Time Updates**:
   - Open another terminal
   - Send telemetry updates (Step 7)
   - Watch the map update in real-time

5. **Login as Driver**:
   - Logout
   - Login with `driver@trackit.com` / `password123`
   - See assigned vehicle
   - Use "Start Telemetry Simulation" button

## 🧪 Advanced Testing

### Test Rate Limiting

Try multiple login attempts quickly:

```bash
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@trackit.com","password":"wrong"}' &
done
```

After 5 failed attempts, you should get rate limited.

### Test WebSocket Connection

Create a test file `test-websocket.js`:

```javascript
const io = require('socket.io-client');

const socket = io('http://localhost:3000/admin', {
  auth: { token: process.env.ADMIN_TOKEN }
});

socket.on('connect', () => {
  console.log('✅ Connected to WebSocket');
});

socket.on('vehicle:update', (data) => {
  console.log('🚗 Vehicle update:', data);
});

socket.on('alert:new', (data) => {
  console.log('🚨 New alert:', data);
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected');
});
```

Run:
```bash
ADMIN_TOKEN="<your-token>" node test-websocket.js
```

Then send telemetry updates and watch the console.

### Test Kafka Topics

Check if Kafka topics are created:

```bash
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092
```

Should show:
- `telemetry.raw`
- `alerts.events`

### Test Database

Connect to PostgreSQL:

```bash
docker-compose exec postgres psql -U trackit -d trackit
```

Query users:
```sql
SELECT * FROM users;
SELECT * FROM vehicles;
SELECT * FROM vehicle_latest_states;
SELECT * FROM alerts;
```

### Test Redis

```bash
docker-compose exec redis redis-cli
```

Check cached vehicle states:
```redis
KEYS vehicle:*
GET vehicle:<vehicle-id>:state
```

## 🔍 Verification Checklist

- [ ] All services are running (`docker-compose ps`)
- [ ] Can create admin user
- [ ] Can create driver user
- [ ] Can create vehicle
- [ ] Can assign driver to vehicle
- [ ] Driver can send telemetry
- [ ] Admin can view vehicles with telemetry
- [ ] Can create geofence
- [ ] Alerts are generated when vehicle exits geofence
- [ ] Frontend loads and shows login page
- [ ] Can login as admin
- [ ] Map shows vehicles
- [ ] Real-time updates work (send telemetry, see map update)
- [ ] Alerts appear in real-time
- [ ] Can login as driver
- [ ] Driver sees assigned vehicle
- [ ] Telemetry simulation works

## 🐛 Troubleshooting

### Services won't start

```bash
# Check logs
docker-compose logs <service-name>

# Common issues:
# - Port conflicts: Change ports in docker-compose.yml
# - Database not ready: Wait for postgres healthcheck
# - Kafka not ready: Wait for kafka to fully start
```

### Database migration errors

```bash
# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up -d postgres
# Wait for postgres to be ready
docker-compose exec auth-service npx prisma migrate deploy
# Repeat for other services
```

### Kafka connection issues

```bash
# Check Kafka logs
docker-compose logs kafka

# Verify Kafka is accessible
docker-compose exec kafka kafka-broker-api-versions --bootstrap-server localhost:9092
```

### WebSocket not connecting

1. Check API Gateway logs: `docker-compose logs api-gateway`
2. Verify token is valid: `curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/auth/me`
3. Check browser console for connection errors
4. Verify CORS settings in API Gateway

### No real-time updates

1. Check Kafka consumer logs: `docker-compose logs alert-service api-gateway`
2. Verify Kafka topics exist: `docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092`
3. Check if telemetry is being published: Look for "Published telemetry event" in telemetry-service logs
4. Verify WebSocket connection in browser DevTools → Network → WS

## 📊 Performance Testing

### Load Test Telemetry Ingestion

```bash
# Install Apache Bench or use curl in loop
for i in {1..100}; do
  curl -X POST http://localhost:3000/api/telemetry/ingest \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $DRIVER_TOKEN" \
    -d "{
      \"latitude\": $(echo "40.7128 + ($i * 0.001)" | bc),
      \"longitude\": $(echo "-74.0060 + ($i * 0.001)" | bc),
      \"speed\": $((50 + i % 30)),
      \"engineStatus\": \"ON\",
      \"heading\": $((i * 3 % 360))
    }" &
done
wait
```

### Monitor Kafka Lag

```bash
docker-compose exec kafka kafka-consumer-groups \
  --bootstrap-server localhost:9092 \
  --describe \
  --group alert-service-telemetry-consumers
```

## 🎯 Test Scenarios

### Scenario 1: Complete Fleet Lifecycle

1. Create admin user
2. Create 3 vehicles
3. Create 3 drivers
4. Assign each driver to a vehicle
5. Create geofences
6. Simulate telemetry for all vehicles
7. Verify all vehicles appear on map
8. Verify alerts are generated
9. Resolve alerts

### Scenario 2: Real-Time Monitoring

1. Open admin dashboard
2. Send continuous telemetry updates
3. Verify map updates in real-time
4. Verify speed/status updates in vehicle list
5. Verify alerts appear in real-time

### Scenario 3: Driver Workflow

1. Login as driver
2. View assigned vehicle
3. Start telemetry simulation
4. Verify telemetry is being sent
5. Stop simulation

## ✅ Success Criteria

The system is working correctly if:

- ✅ All services start without errors
- ✅ Database migrations run successfully
- ✅ Users can register and login
- ✅ Vehicles can be created and assigned
- ✅ Telemetry data is ingested and persisted
- ✅ Kafka events are published and consumed
- ✅ Alerts are generated for geofence violations
- ✅ Frontend displays vehicles on map
- ✅ Real-time updates work via WebSocket
- ✅ Rate limiting prevents abuse
- ✅ JWT authentication works correctly

---

**Happy Testing! 🚀**
