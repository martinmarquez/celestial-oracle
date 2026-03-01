import os
import json
import swisseph as swe
import anthropic as _anthropic
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Constants ────────────────────────────────────────────────────────────────

PLANETS = {
    "Sun":     swe.SUN,
    "Moon":    swe.MOON,
    "Mercury": swe.MERCURY,
    "Venus":   swe.VENUS,
    "Mars":    swe.MARS,
    "Jupiter": swe.JUPITER,
    "Saturn":  swe.SATURN,
    "Uranus":  swe.URANUS,
    "Neptune": swe.NEPTUNE,
    "Pluto":   swe.PLUTO,
}

ZODIAC_SIGNS = [
    "Aries", "Taurus", "Gemini", "Cancer",
    "Leo", "Virgo", "Libra", "Scorpio",
    "Sagittarius", "Capricorn", "Aquarius", "Pisces",
]

PLANET_GLYPHS = {
    "Sun": "☉", "Moon": "☽", "Mercury": "☿", "Venus": "♀", "Mars": "♂",
    "Jupiter": "♃", "Saturn": "♄", "Uranus": "⛢", "Neptune": "♆", "Pluto": "♇",
}

ASPECT_DEFS = [
    {"type": "conjunction", "angle": 0,   "orb": 8},
    {"type": "sextile",     "angle": 60,  "orb": 4},
    {"type": "square",      "angle": 90,  "orb": 7},
    {"type": "trine",       "angle": 120, "orb": 7},
    {"type": "opposition",  "angle": 180, "orb": 8},
]

# ─── Calculation helpers ──────────────────────────────────────────────────────

def calc_aspects(planets: list) -> list:
    aspects = []
    for i in range(len(planets) - 1):
        for j in range(i + 1, len(planets)):
            p1 = planets[i]
            p2 = planets[j]
            diff = abs(p1["absoluteDegree"] - p2["absoluteDegree"])
            if diff > 180:
                diff = 360 - diff
            for adef in ASPECT_DEFS:
                orb = abs(diff - adef["angle"])
                if orb <= adef["orb"]:
                    # Applying: faster planet moving toward exact aspect
                    is_applying = (p1["speed"] > p2["speed"]) == (diff < adef["angle"])
                    aspects.append({
                        "planet1": p1["planet"],
                        "planet2": p2["planet"],
                        "type": adef["type"],
                        "orb": round(orb, 3),
                        "isApplying": is_applying,
                    })
                    break
    return aspects


def calc_inter_aspects(chart_a: dict, chart_b: dict) -> list:
    results = []
    for p1 in chart_a["planets"]:
        for p2 in chart_b["planets"]:
            diff = abs(p1["absoluteDegree"] - p2["absoluteDegree"])
            if diff > 180:
                diff = 360 - diff
            for adef in ASPECT_DEFS:
                orb = abs(diff - adef["angle"])
                if orb <= adef["orb"]:
                    results.append({
                        "planet1": p1["planet"],
                        "planet2": p2["planet"],
                        "type": adef["type"],
                        "orb": round(orb, 3),
                        "isApplying": False,
                        "personLabel": "A",
                    })
                    break
    return results


def calculate_chart(birth_data: dict) -> dict:
    year, month, day = (int(x) for x in birth_data["date"].split("-"))
    hour, minute = (int(x) for x in birth_data["time"].split(":"))
    lat = float(birth_data["latitude"])
    lng = float(birth_data["longitude"])

    # Julian Day Number (UT)
    jd_ut = swe.julday(year, month, day, hour + minute / 60.0, swe.GREG_CAL)

    # Planetary positions with speed
    flags = swe.FLG_SWIEPH | swe.FLG_SPEED
    planets = []

    for name, body in PLANETS.items():
        result, _ = swe.calc_ut(jd_ut, body, flags)
        lon = result[0]   # ecliptic longitude 0–360
        speed = result[3] # lon speed degrees/day (negative = retrograde)
        sign_idx = int(lon / 30)
        degree_in_sign = lon % 30

        planets.append({
            "planet": name,
            "glyph": PLANET_GLYPHS[name],
            "sign": ZODIAC_SIGNS[sign_idx],
            "degree": degree_in_sign,
            "absoluteDegree": lon,
            "house": 1,          # assigned below
            "isRetrograde": speed < 0,
            "speed": speed,
        })

    # House cusps — Whole Sign system
    cusps, ascmc = swe.houses(jd_ut, lat, lng, b"W")
    asc = ascmc[0]   # Ascendant degree
    mc  = ascmc[1]   # Midheaven degree

    asc_sign_idx = int(asc / 30)
    houses = []
    for i in range(12):
        sign_idx = (asc_sign_idx + i) % 12
        cusp_deg = float(sign_idx * 30)
        houses.append({
            "house": i + 1,
            "sign": ZODIAC_SIGNS[sign_idx],
            "degree": cusp_deg,
            "signDegree": cusp_deg % 30,
        })

    # Assign house to each planet (Whole Sign: planet sign → house index)
    for planet in planets:
        planet_sign_idx = int(planet["absoluteDegree"] / 30)
        planet["house"] = (planet_sign_idx - asc_sign_idx) % 12 + 1

    aspects = calc_aspects(planets)

    return {
        "birthData": birth_data,
        "planets": planets,
        "houses": houses,
        "aspects": aspects,
        "ascendant": asc,
        "midheaven": mc,
    }

# ─── Prompt formatters ────────────────────────────────────────────────────────

def format_chart_prompt(chart: dict) -> str:
    bd = chart["birthData"]
    asc = chart["ascendant"]
    mc  = chart["midheaven"]
    asc_sign = ZODIAC_SIGNS[int(asc / 30)]
    mc_sign  = ZODIAC_SIGNS[int(mc / 30)]

    planet_lines = "\n".join(
        f"- {p['planet']}: {p['sign']} {p['degree']:.1f}°, House {p['house']}"
        + (" (Retrograde)" if p["isRetrograde"] else "")
        for p in chart["planets"]
    )
    aspect_lines = "\n".join(
        f"- {a['planet1']} {a['type']} {a['planet2']} (orb {a['orb']:.1f}°)"
        for a in chart["aspects"]
    ) or "(none within standard orbs)"

    return f"""You are a wise and compassionate astrologer. Provide a detailed, personalized natal chart reading based on the following data. Focus on core personality (Sun, Moon, Ascendant), dominant elements, key aspects, and life themes. Reference specific placements — do not be generic. Write in an evocative, mystical yet grounded tone. 4–6 paragraphs.

Birth Chart for {bd['name']}
Born: {bd['date']} at {bd['time']} UTC
Location: {bd.get('locationName', '')}

PLANETARY POSITIONS:
{planet_lines}

Ascendant: {asc_sign} {asc % 30:.1f}°
Midheaven: {mc_sign} {mc % 30:.1f}°

KEY ASPECTS:
{aspect_lines}"""


def format_tarot_prompt(cards: list, spread: str, question: str) -> str:
    card_lines = "\n\n".join(
        f'Position "{c["position"]}": {c["card"]["name"]}'
        + (" (Reversed)" if c["isReversed"] else "")
        + f'\n  Keywords: {", ".join(c["card"]["keywords"])}'
        + f'\n  Meaning: {c["card"]["reversedMeaning"] if c["isReversed"] else c["card"]["uprightMeaning"]}'
        for c in cards
    )
    spread_label = {
        "single":     "Single Card",
        "three-card": "Past-Present-Future",
        "celtic-cross":"Celtic Cross",
    }.get(spread, spread)

    return f"""You are an insightful and empathetic tarot reader. Provide a personalized reading for the following spread.

Question: "{question or 'General guidance'}"
Spread: {spread_label}

CARDS DRAWN:
{card_lines}

Weave these cards into a cohesive narrative. Address each card's position and how they speak to one another. Acknowledge reversed cards as internalized or blocked energy. Warm, encouraging, mystical tone. 3–5 paragraphs."""


def format_synastry_prompt(synastry: dict) -> str:
    def summary(chart):
        bd = chart["birthData"]
        asc = chart["ascendant"]
        mc  = chart["midheaven"]
        asc_sign = ZODIAC_SIGNS[int(asc / 30)]
        mc_sign  = ZODIAC_SIGNS[int(mc / 30)]
        lines = "\n".join(
            f"- {p['planet']}: {p['sign']} {p['degree']:.1f}°, House {p['house']}"
            + (" (Retrograde)" if p["isRetrograde"] else "")
            for p in chart["planets"]
        )
        return (
            f"Birth Chart for {bd['name']}\n"
            f"Born: {bd['date']} at {bd['time']} UTC\n"
            f"Location: {bd.get('locationName', '')}\n\n"
            f"PLANETARY POSITIONS:\n{lines}\n\n"
            f"Ascendant: {asc_sign} {asc % 30:.1f}°\n"
            f"Midheaven: {mc_sign} {mc % 30:.1f}°"
        )

    inter_lines = "\n".join(
        f"- {synastry['personA']['birthData']['name']}'s {a['planet1']} "
        f"{a['type']} {synastry['personB']['birthData']['name']}'s {a['planet2']} "
        f"(orb {a['orb']:.1f}°)"
        for a in synastry["interAspects"]
    ) or "(no major inter-aspects found within standard orbs)"

    return f"""You are a synastry astrologer. Analyze the compatibility between these two people based on their birth charts and inter-aspects. Focus on attraction, communication, challenges, and long-term potential. 4–5 paragraphs.

PERSON A:
{summary(synastry['personA'])}

PERSON B:
{summary(synastry['personB'])}

INTER-ASPECTS:
{inter_lines}"""

# ─── Claude SSE streaming ─────────────────────────────────────────────────────

async def stream_claude(prompt: str):
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        yield 'data: {"error": "ANTHROPIC_API_KEY not set in backend .env"}\n\n'
        yield "data: [DONE]\n\n"
        return

    client = _anthropic.AsyncAnthropic(api_key=api_key)
    try:
        async with client.messages.stream(
            model="claude-opus-4-6",
            max_tokens=1500,
            messages=[{"role": "user", "content": prompt}],
        ) as stream:
            async for text in stream.text_stream:
                yield f"data: {json.dumps(text)}\n\n"
    except Exception as e:
        yield f"data: {json.dumps(f'[Error: {str(e)}]')}\n\n"
    finally:
        yield "data: [DONE]\n\n"

# ─── Request models ───────────────────────────────────────────────────────────

class BirthDataModel(BaseModel):
    name: str
    date: str
    time: str
    latitude: float
    longitude: float
    locationName: Optional[str] = ""

class SynastryRequest(BaseModel):
    personA: dict
    personB: dict

class TarotRequest(BaseModel):
    cards: list
    spread: str
    question: Optional[str] = ""

class ChartRequest(BaseModel):
    birthData: dict
    planets: list
    houses: list
    aspects: list
    ascendant: float
    midheaven: float

class SynastryInterpretRequest(BaseModel):
    personA: dict
    personB: dict
    interAspects: list

# ─── Endpoints ────────────────────────────────────────────────────────────────

@app.post("/api/chart")
def chart_endpoint(body: BirthDataModel):
    try:
        return calculate_chart(body.model_dump())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/synastry")
def synastry_endpoint(body: SynastryRequest):
    try:
        chart_a = calculate_chart(body.personA)
        chart_b = calculate_chart(body.personB)
        inter   = calc_inter_aspects(chart_a, chart_b)
        return {"personA": chart_a, "personB": chart_b, "interAspects": inter}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/interpret/chart")
def interpret_chart_endpoint(chart: ChartRequest):
    prompt = format_chart_prompt(chart.model_dump())
    return StreamingResponse(
        stream_claude(prompt),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.post("/api/interpret/tarot")
def interpret_tarot_endpoint(body: TarotRequest):
    prompt = format_tarot_prompt(body.cards, body.spread, body.question or "")
    return StreamingResponse(
        stream_claude(prompt),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.post("/api/interpret/synastry")
def interpret_synastry_endpoint(body: SynastryInterpretRequest):
    prompt = format_synastry_prompt(body.model_dump())
    return StreamingResponse(
        stream_claude(prompt),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.get("/health")
def health():
    return {"status": "ok"}
