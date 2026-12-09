-- Run once in SSMS. Existing databases are not overwritten.
IF DB_ID('SmartDeliveryDB') IS NULL CREATE DATABASE SmartDeliveryDB;
GO
USE SmartDeliveryDB;
GO
IF OBJECT_ID('dbo.delivery_points') IS NULL
BEGIN
CREATE TABLE delivery_points (
 id INT IDENTITY(1,1) PRIMARY KEY, name NVARCHAR(100) NOT NULL UNIQUE,
 latitude FLOAT NOT NULL, longitude FLOAT NOT NULL
);
CREATE TABLE routes (
 id INT IDENTITY(1,1) PRIMARY KEY,
 source_id INT NOT NULL REFERENCES delivery_points(id),
 destination_id INT NOT NULL REFERENCES delivery_points(id),
 distance_km INT NOT NULL CHECK(distance_km > 0),
 avg_time_min INT NOT NULL CHECK(avg_time_min > 0),
 UNIQUE(source_id, destination_id)
);
INSERT INTO delivery_points (name, latitude, longitude) VALUES
('Hyderabad', 17.3850, 78.4867),
('Bangalore', 12.9716, 77.5946),
('Chennai',   13.0827, 80.2707),
('Pune',      18.5204, 73.8567),
('Mumbai',    19.0760, 72.8777),
('Delhi',     28.7041, 77.1025),
('Kolkata',   22.5726, 88.3639),
('Nagpur',    21.1458, 79.0882),
('Ahmedabad', 23.0225, 72.5714),
('Jaipur',    26.9124, 75.7873);

-- ============================================
-- Sample Data: Routes (edges) — time in minutes, distance in km
-- Graph is not fully connected (mimics real road network gaps)
-- ============================================
INSERT INTO routes (source_id, destination_id, distance_km, avg_time_min) VALUES
(1, 2, 570, 480),   -- Hyderabad -> Bangalore
(1, 3, 625, 510),   -- Hyderabad -> Chennai
(1, 4, 560, 470),   -- Hyderabad -> Pune
(1, 8, 500, 420),   -- Hyderabad -> Nagpur
(2, 3, 350, 300),   -- Bangalore -> Chennai
(2, 9, 980, 720),   -- Bangalore -> Ahmedabad
(3, 4, 1170, 900),  -- Chennai -> Pune
(4, 5, 150, 180),   -- Pune -> Mumbai
(4, 8, 720, 540),   -- Pune -> Nagpur
(5, 9, 530, 420),   -- Mumbai -> Ahmedabad
(5, 6, 1400, 1080), -- Mumbai -> Delhi
(6, 10, 280, 300),  -- Delhi -> Jaipur
(6, 7, 1500, 1200), -- Delhi -> Kolkata
(8, 6, 890, 660),   -- Nagpur -> Delhi
(8, 7, 1000, 780),  -- Nagpur -> Kolkata
(9, 10, 660, 540),  -- Ahmedabad -> Jaipur
(10, 6, 280, 300);  -- Jaipur -> Delhi

END;
GO
IF OBJECT_ID('dbo.deliveries') IS NULL
CREATE TABLE deliveries (
 id INT IDENTITY(1,1) PRIMARY KEY,
 source_id INT NOT NULL REFERENCES delivery_points(id),
 destination_id INT NOT NULL REFERENCES delivery_points(id),
 route_path NVARCHAR(1000) NOT NULL,
 distance_km INT NOT NULL,
 created_at DATETIME2 DEFAULT SYSDATETIME()
);
GO
