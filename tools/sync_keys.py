"""Synchronize missing navigation, components, and workspace keys across all 23 locale catalogs."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MESSAGES_DIR = ROOT / "apps" / "web" / "messages"

NEW_KEYS_EN = {
    "nav": {
        "ev": "EV Charging & Fleet",
        "insights": "Energy Insights",
        "solar-battery": "Solar & Storage",
        "tariffs": "Tariffs",
    },
    "components": {
        "title": "UI Component Showcase",
        "description": "Design tokens and components for UrjaSutra",
        "buttonTitle": "Buttons",
        "primary": "Primary",
        "secondary": "Secondary",
        "ghost": "Ghost",
        "danger": "Danger",
        "cardTitle": "Interactive Card",
        "cardBody": "Card Content and states",
        "verified": "Verified",
        "sample": "Sample",
        "inputTitle": "Inputs",
        "inputPlaceholder": "Type here...",
        "progressTitle": "Progress Steps",
        "trustTitle": "Trust Strip",
    },
    "workspace": {
        "title": "Energy Workspace",
        "subtitle": "Energy workflow management and tracking",
    },
    "common": {
        "learnMore": "Learn more",
        "backToHome": "Back to Home",
        "phaseLabel": "Phase {number}",
        "comingLater": "Coming soon",
        "openGallery": "Open Gallery",
        "phase0Notice": "Platform Foundation",
    },
}

NEW_KEYS_MR = {
    "nav": {
        "ev": "ईव्ही चार्जिंग आणि फ्लीट",
        "insights": "ऊर्जा अंतर्दृष्टी",
        "solar-battery": "सौर आणि स्टोरेज",
        "tariffs": "टॅरिफ",
    },
    "components": {
        "title": "UI घटक प्रदर्शन",
        "description": "ऊर्जासूत्रचे डिझाइन टोकन्स आणि घटक",
        "buttonTitle": "बटणे",
        "primary": "प्राथमिक",
        "secondary": "दुय्यम",
        "ghost": "घोस्ट",
        "danger": "धोका",
        "cardTitle": "संवादी कार्ड",
        "cardBody": "कार्ड तपशील आणि स्थिती",
        "verified": "सत्यापित",
        "sample": "नमुना",
        "inputTitle": "इनपुट",
        "inputPlaceholder": "येथे टाईप करा...",
        "progressTitle": "प्रगती टप्पे",
        "trustTitle": "विश्वसनीयता पट्टी",
    },
    "workspace": {
        "title": "ऊर्जा कार्यक्षेत्र",
        "subtitle": "ऊर्जा कार्यप्रवाह व्यवस्थापन आणि ट्रॅकिंग",
    },
    "common": {
        "learnMore": "अधिक जाणून घ्या",
        "backToHome": "मुख्यपृष्ठावर परत जा",
        "phaseLabel": "टप्पा {number}",
        "comingLater": "लवकरच येत आहे",
        "openGallery": "गॅलरी उघडा",
        "phase0Notice": "प्लॅटफॉर्म पायाभूत रचना",
    },
}

NEW_KEYS_HI = {
    "nav": {
        "ev": "ईवी चार्जिंग और फ्लीट",
        "insights": "ऊर्जा अंतर्दृष्टि",
        "solar-battery": "सौर और स्टोरेज",
        "tariffs": "टैरिफ",
    },
    "components": {
        "title": "UI घटक प्रदर्शन",
        "description": "ऊर्जासूत्र के डिज़ाइन टोकन और घटक",
        "buttonTitle": "बटन",
        "primary": "प्राथमिक",
        "secondary": "द्वितीयक",
        "ghost": "घोस्ट",
        "danger": "खतरा",
        "cardTitle": "संवादात्मक कार्ड",
        "cardBody": "कार्ड विवरण और स्थितियाँ",
        "verified": "सत्यापित",
        "sample": "नमूना",
        "inputTitle": "इनपुट",
        "inputPlaceholder": "यहाँ टाइप करें...",
        "progressTitle": "प्रगति चरण",
        "trustTitle": "विश्वसनीयता पट्टी",
    },
    "workspace": {
        "title": "ऊर्जा कार्यक्षेत्र",
        "subtitle": "ऊर्जा कार्यप्रवाह प्रबंधन और ट्रैकिंग",
    },
    "common": {
        "learnMore": "और जानें",
        "backToHome": "होमपेज पर वापस",
        "phaseLabel": "चरण {number}",
        "comingLater": "जल्द आ रहा है",
        "openGallery": "गैलरी खोलें",
        "phase0Notice": "प्लेटफ़ॉर्म नींव",
    },
}


def deep_merge(target: dict, source: dict):
    for k, v in source.items():
        if isinstance(v, dict):
            node = target.setdefault(k, {})
            deep_merge(node, v)
        else:
            if k not in target:
                target[k] = v


def main():
    for f in MESSAGES_DIR.glob("*.json"):
        data = json.loads(f.read_text(encoding="utf-8"))
        if f.name == "mr.json":
            deep_merge(data, NEW_KEYS_MR)
        elif f.name == "hi.json":
            deep_merge(data, NEW_KEYS_HI)
        else:
            deep_merge(data, NEW_KEYS_EN)

        f.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Updated {f.name}")


if __name__ == "__main__":
    main()
