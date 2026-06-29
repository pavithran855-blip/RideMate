"""Chennai-area locations with coordinates and distance offsets (km from Porur hub)."""

PLACE_KM: dict[str, float] = {
    "Porur": 0,
    "Poonamallee": 8,
    "Pallavaram": 18,
    "Perambur": 22,
    "Parrys Corner": 20,
    "T Nagar": 12,
    "Tambaram": 25,
    "Thiruvanmiyur": 24,
    "Velachery": 18,
    "Vadapalani": 7,
    "Guindy": 12,
    "Anna Nagar": 15,
    "Adyar": 21,
    "Ambattur": 16,
    "Chromepet": 22,
    "Kodambakkam": 9,
    "Mylapore": 20,
    "Nungambakkam": 13,
    "Saidapet": 14,
    "Egmore": 18,
    "Salem": 340,
}

PLACE_COORDS: dict[str, dict[str, float]] = {
    "Porur": {"lat": 13.0358, "lng": 80.2020},
    "Poonamallee": {"lat": 13.0489, "lng": 80.0949},
    "Pallavaram": {"lat": 12.9675, "lng": 80.1491},
    "Perambur": {"lat": 13.1139, "lng": 80.2270},
    "Parrys Corner": {"lat": 13.0880, "lng": 80.2831},
    "T Nagar": {"lat": 13.0418, "lng": 80.2341},
    "Tambaram": {"lat": 12.9249, "lng": 80.1000},
    "Thiruvanmiyur": {"lat": 12.9860, "lng": 80.2584},
    "Velachery": {"lat": 12.9815, "lng": 80.2180},
    "Vadapalani": {"lat": 13.0507, "lng": 80.2120},
    "Guindy": {"lat": 13.0067, "lng": 80.2206},
    "Anna Nagar": {"lat": 13.0850, "lng": 80.2101},
    "Adyar": {"lat": 13.0012, "lng": 80.2565},
    "Ambattur": {"lat": 13.0982, "lng": 80.1614},
    "Chromepet": {"lat": 12.9516, "lng": 80.1462},
    "Kodambakkam": {"lat": 13.0519, "lng": 80.2244},
    "Mylapore": {"lat": 13.0339, "lng": 80.2619},
    "Nungambakkam": {"lat": 13.0609, "lng": 80.2425},
    "Saidapet": {"lat": 13.0207, "lng": 80.2240},
    "Egmore": {"lat": 13.0732, "lng": 80.2609},
    "Salem": {"lat": 11.6643, "lng": 78.1460},
}

CHENNAI_CENTER = {"lat": 13.0827, "lng": 80.2707}

FARE_RATES: dict[str, int] = {
    "Bike": 30,
    "Auto": 35,
    "Cab": 45,
    "Ambulance": 0,
}

ETA_MINUTES: dict[str, int] = {
    "Bike": 5,
    "Auto": 3,
    "Cab": 2,
    "Ambulance": 2,
}
