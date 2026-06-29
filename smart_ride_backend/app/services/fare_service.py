from app.data.places import ETA_MINUTES, FARE_RATES, PLACE_KM


def calculate_distance(pickup: str, drop: str) -> float:
    pickup_km = PLACE_KM.get(pickup, 0)
    drop_km = PLACE_KM.get(drop, 10)
    return max(abs(drop_km - pickup_km), 5)


def calculate_fare(ride_type: str, distance_km: float) -> float:
    rate = FARE_RATES.get(ride_type, 0)
    if ride_type == "Ambulance":
        return 0.0
    return round(distance_km * rate, 2)


def get_fare_options(pickup: str, drop: str) -> dict:
    distance_km = calculate_distance(pickup, drop)
    options = []

    for ride_type in ("Bike", "Auto", "Cab", "Ambulance"):
        options.append({
            "ride_type": ride_type,
            "fare": calculate_fare(ride_type, distance_km),
            "eta_minutes": ETA_MINUTES[ride_type],
            "rate_per_km": FARE_RATES[ride_type],
        })

    return {
        "pickup": pickup,
        "drop": drop,
        "distance_km": distance_km,
        "options": options,
    }


def search_places(query: str) -> list[str]:
    if not query:
        return sorted(PLACE_KM.keys())
    q = query.lower()
    return [place for place in PLACE_KM if place.lower().startswith(q)]
