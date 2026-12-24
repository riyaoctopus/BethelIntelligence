"""Refresh server/data/resale.json from the public Octopus Estates resale directory.

Run from the project root:  python scripts/import-resale.py   (then rebuild / restart the server)
Photos are not copied: the site shows them straight from octopusestates.com.
"""
import json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

SRC = "https://www.octopusestates.com"
OUT = Path(__file__).resolve().parent.parent / "server" / "data" / "resale.json"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (listing-import)"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode("utf-8")
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2)


def tidy(s):
    return re.sub(r"\s+", " ", str(s or "")).strip(" ,")


def locality(address):
    parts = [tidy(p) for p in re.split(r"[,\n]", address) if tidy(p)]
    for i, p in enumerate(parts):
        if re.match(r"(?i)^(bengaluru|bangalore)\b", p) and i:
            parts = parts[:i]
            break
    for p in reversed(parts):
        if not re.search(r"(?i)\d|karnataka|india|taluk|hobli|central bang|^bangalore$", p) and 2 < len(p) <= 32:
            return p
    return "Bengaluru"


def rupees(label):
    m = re.search(r"([\d.,]+)\s*(cr|lakh)?", label.replace("₹", ""), re.I)
    if not m:
        return 0
    n = float(m.group(1).replace(",", ""))
    unit = (m.group(2) or "").lower()
    return round(n * (1e7 if unit == "cr" else 1e5 if unit.startswith("lakh") else 1))


def description(text):
    # keep the seller's own words, without phone numbers / emails from the source listing
    text = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+", "", str(text or ""))
    text = re.sub(r"(?:\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b", "", text)
    lines = [re.sub(r"\s+", " ", l.replace("\u2060", "")).strip(" *•\t") for l in text.splitlines()]
    return "\n".join(l for l in lines if l)


def map_place(link):
    """The place name and pin behind the seller's Google Maps link, when it has them."""
    if not link:
        return "", ""
    try:
        req = urllib.request.Request(link if link.startswith("http") else "https://" + link, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as r:
            url = urllib.parse.unquote_plus(r.geturl())
    except Exception:
        return "", ""
    name = re.search(r"/maps/(?:place|search|dir/)/([^/@]+)", url) or re.search(r"[?&]q=([^&]+)", url)
    name = tidy(name.group(1).split("|")[0]) if name else ""
    head = name.split(",")[0]
    name = head if " " in head else name  # "Calgary, House of Hiranandani" needs both parts
    pin = re.search(r"!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)", url) or ("/maps/dir/" not in url and re.search(r"@(-?\d+\.\d+),(-?\d+\.\d+)", url))
    point = f"{pin[1]},{pin[2]}" if pin else ""
    # some links are a bare pin: coordinates instead of a name
    if re.match(r"^-?\d+(\.\d+|\u00b0)", name):
        if not point:
            both = re.search(r"(-?\d+\.\d+),\s*(-?\d+\.\d+)", name)
            point = f"{both[1]},{both[2]}" if both else ""
        name = ""
    return name, point


def build(item):
    pid = item["id"]
    detail = json.loads(get(f"{SRC}/api/properties/{pid}"))
    page = get(f"{SRC}/properties/{pid}")
    cover = re.search(r"attachment_id=(\d+)", item.get("image") or "")
    ids = [cover.group(1)] if cover else []
    # some listings serve their gallery as ?gen_attachment_id=, stored with a "g" prefix
    for gen, a in re.findall(rf"property-image/{pid}\?(gen_)?attachment_id=(\d+)", page):
        a = ("g" if gen else "") + a
        if a not in ids and "g" + a not in ids and a.lstrip("g") not in ids:
            ids.append(a)
    floor = re.search(r"Floor Level</p><p[^>]*>([^<]+)</p>", page)
    floor = tidy(floor.group(1)).replace(" of —", "") if floor else ""
    of = re.fullmatch(r"(\d+) of (\d+)", floor)
    if of and int(of[1]) > int(of[2]):  # source typo such as "38 of 6"
        floor = ""
    rera = re.search(r"RERA Number</p><p[^>]*>([^<]+)</p>", page)
    address = tidy(item.get("location"))
    slug = re.sub(r"[^a-z0-9]+", "-", item["title"].lower()).strip("-") + "-" + pid[-6:]
    area = re.search(r"[\d,]+(?:\.\d+)?", item.get("area") or "")
    map_name, map_point = map_place(detail.get("locationLink") or "")
    words = lambda s: set(re.findall(r"[a-z]{4,}", s.lower())) - {"plot", "plots"}
    if (item.get("filterCategory") == "Plot") and not words(map_name) & words(item["title"]):
        map_name = ""  # a village name, not the property
    return {
        "id": pid,
        "slug": slug,
        "title": tidy(item["title"]),
        "priceLabel": item["price"],
        "price": rupees(item["price"]),
        "address": address,
        "locality": locality(item.get("location") or ""),
        "kind": item.get("filterCategory") or "Apartment",
        "propertyType": tidy(item.get("propertyType")),
        "beds": int(item.get("bedrooms") or 0),
        "baths": int(item.get("bathrooms") or 0),
        "areaSqft": float(area.group(0).replace(",", "")) if area else 0,
        "furnishing": tidy(detail.get("furnishingStatus")),
        "facing": tidy(detail.get("facing")),
        "parking": tidy(detail.get("parking")),
        "availability": tidy(detail.get("availability")) if tidy(detail.get("availability")) in ("Ready to Move-in", "Under Construction", "A living Society") else "",
        "rera": tidy(rera.group(1)) if rera else "",
        "floor": floor if floor not in ("—", "0") else "",
        "amenities": item.get("amenities") or detail.get("amenities") or [],
        "description": description(item.get("description") or detail.get("description")),
        "mapLink": detail.get("locationLink") or "",
        "mapName": map_name,
        "mapPoint": map_point,
        "sold": item.get("unavailableLabel") == "Sold",
        "updatedAt": (item.get("updatedAt") or "")[:10],
        "photos": ids,
    }


def main():
    listing = json.loads(get(f"{SRC}/api/properties?page=1&per_page=100"))
    items = listing["properties"]
    total = listing.get("pagination", {})
    with ThreadPoolExecutor(4) as pool:
        rows = list(pool.map(build, items))
    OUT.write_text(json.dumps({"fetched": date.today().isoformat(), "imageBase": f"{SRC}/api/property-image/", "items": rows}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(rows)} listings ({sum(r['sold'] for r in rows)} sold) -> {OUT}  {total}")


if __name__ == "__main__":
    sys.exit(main())
