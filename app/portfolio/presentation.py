"""Editorial presentation of stored projects and two documented case studies.

The portfolio store remains the source of truth for publication and custom work.
Illustrations are original visual studies, rather than screenshots or model output.
"""
from __future__ import annotations

from pathlib import Path

from flask import current_app
from markupsafe import Markup

from . import get_portfolio_store


_STUDIES = {
    "polydiff": {
        "title": "Polydiff", "art": "polydiff", "category": "Generative modeling",
        "summary": "Learning to recover geometry from noise.",
        "description": "A diffusion model trained on synthetic two-dimensional polygons. A small, inspectable setting for exploring how generative models recover structure.",
        "role": "Model, data, and evaluation", "medium": "Python / PyTorch", "year": "Research study",
        "chapters": [
            ("The question", "Can a denoiser learn geometry?", "Polygons offer a compact setting for studying generative modeling. Each sample is represented by its vertices, making the data, sampling process, and evaluation directly inspectable."),
            ("The construction", "A deliberately small model.", "A timestep-conditioned MLP predicts noise in a DDPM. Synthetic polygons are centered, scale-normalized, and ordered before training; sampling iteratively recovers their vertex coordinates."),
            ("The evidence", "A baseline with room to improve.", "The documented evaluation generated valid, non-self-intersecting polygons, while regularity remained below the training distribution. The next questions concern larger evaluations and graph-aware or equivariant architectures."),
        ],
        "links": [("Source code", "https://github.com/Jerenemy/polydiff"), ("Research notes", "/blog/polydiff")],
    },
    "curve-explorer": {
        "title": "Curve Explorer", "art": "curves", "category": "Product engineering",
        "summary": "Three curve workflows. One interface.",
        "description": "Visualization, comparison, and rebuilding brought together inside ONYX Pro. Built during a software engineering internship at Chatham Financial.",
        "role": "Feature ownership / Frontend", "medium": "React / TypeScript / .NET APIs", "year": "Summer 2026",
        "chapters": [
            ("The problem", "More than ten manual steps.", "Curve visualization, comparison, and rebuilding required a series of separate actions. Curve Explorer consolidated those activities into a single workflow."),
            ("The construction", "Interface through integration.", "I owned the React and TypeScript feature and integrated it with C#/.NET REST APIs, using Swagger/OpenAPI to work with the backend services."),
            ("The evidence", "Delivered with verification.", "The feature eliminated more than ten manual steps. Vitest unit tests covered 90% of the new code, alongside the team's coverage, linting, SonarCloud, and automated test requirements."),
        ],
        "links": [("Read the case study", "/blog/chatham-financial-internship")],
    },
    "diffusion": {
        "art": "diffusion", "category": "Molecular research", "summary": "Generative models. Molecular structure.",
        "description": "Investigating structure-conditioned diffusion for generating drug-like molecules aimed at the Y220C mutant of p53.",
        "role": "Machine learning research", "medium": "Diffusion / Equivariant networks", "year": "2025",
        "chapters": [
            ("The question", "Generation with a structural context.", "The research investigates how spatial features of a protein pocket can condition molecular generation, with the p53 Y220C mutant as the target."),
            ("The construction", "Geometry enters the model.", "The project combines SE(3)-equivariant networks, pocket-aware conditioning, and guided sampling to explore molecules predicted to bind the target."),
            ("The evidence", "A research artifact.", "Presented at the ACS Nerd Conference and the Wesleyan Biophysics Retreat. The poster documents the architecture, approach, and research results."),
        ],
        "links": [("Research poster", "/poster-diffusion-2025")],
    },
    "reinforcement-learning": {
        "art": "reinforcement-learning", "category": "Molecular research", "summary": "Molecular design through feedback.",
        "description": "Reinforcement learning for molecular generation, guided by structural insights from molecular dynamics and docking-based rewards.",
        "role": "Machine learning research", "medium": "Reinforcement learning / Simulation", "year": "2024",
        "chapters": [
            ("The question", "Learning from a molecular environment.", "This project explores how feedback from protein conformational behavior can guide molecular generation toward the p53 Y220C mutant."),
            ("The construction", "Simulation, reward, policy.", "MD-derived structural insights and docking-based reward functions feed an actor-critic framework for tuning molecular generation."),
            ("The evidence", "Research made inspectable.", "Presented at the UC Merced Mercury Conference and Wesleyan Biophysics Retreat. The research poster contains the experimental workflow and findings."),
        ],
        "links": [("Research poster", "/poster-rl-2024")],
    },
    "karchive": {
        "art": "archive", "category": "Search / Retrieval", "summary": "Find an answer. Return to its source.",
        "description": "A searchable YouTube archive that combines transcript retrieval, video summaries, and answers with timestamped citations.",
        "role": "Application development", "medium": "React / FastAPI / PostgreSQL", "year": "Software study",
        "chapters": [
            ("The question", "What is inside a video archive?", "An archive becomes useful when its contents can be found. KArchive makes spoken material searchable through transcripts and summaries."),
            ("The construction", "Two kinds of retrieval.", "Semantic and keyword search retrieve relevant transcript passages. The interface connects those passages to generated answers and the moments in their source videos."),
            ("The evidence", "Follow the citation.", "Answers include timestamped citations, allowing the user to inspect the original material. The application brings retrieval and source verification into one experience."),
        ],
        "links": [("Open KArchive", "https://karchive.dad")],
    },
    "zaychess": {
        "art": "chess", "category": "Application engineering", "summary": "Every move, considered.",
        "description": "A Java chess application with local play, AI opponents, saved games, and online matchmaking.",
        "role": "Application / Rule model / Interface", "medium": "Java / Swing / Node.js", "year": "Software study",
        "chapters": [
            ("The construction", "From move rules to multiplayer.", "A rule model, controller, and Swing interface support complete games. A Node.js relay provides online matchmaking; saved games use portable move notation."),
            ("The experience", "The details of a move.", "Click-to-move and drag-and-drop, legal move highlights, promotion, save/load, and AI-aware undo/redo shape the play experience."),
            ("The engine", "An integrated opponent.", "Computer play integrates the Serendipity engine, with difficulty settings and custom behavior at lower levels."),
        ],
        "links": [("Explore Zaychess", "/zaychess"), ("Development notes", "/blog/zaychess")],
    },
    "asteroids": {
        "art": "asteroids", "category": "Games / Interaction", "summary": "A small tribute to an arcade original.",
        "description": "A recreation of Asteroids built from scratch in Python with PyGame, inspired by my dad's memories of playing it in a bowling alley.",
        "role": "Game development", "medium": "Python / PyGame", "year": "Software study",
        "chapters": [
            ("The origin", "An arcade memory.", "My dad grew up playing Asteroids on bowling alley arcade machines. Recreating it was a way to share that memory through software."),
            ("The construction", "Motion, collision, and play.", "Built from scratch in Python using PyGame. The browser version makes the game available to play directly from the site."),
        ],
        "links": [("Play Asteroids", "/game")],
    },
}


def presented_work() -> list[dict]:
    """Published work, including documented studies when their sources exist."""
    result = []
    posts = current_app.config["BLOG_POSTS_DIR"]
    stored = get_portfolio_store().list_items(include_unpublished=True)
    by_id = {item["id"]: item for item in stored}
    for identifier, source in (("polydiff", "polydiff.md"), ("curve-explorer", "chatham-financial-internship.md")):
        if identifier not in by_id and (Path(posts) / source).is_file():
            result.append(_present({"id": identifier, **_STUDIES[identifier]}))
    for item in stored:
        if item["is_published"]:
            result.append(_present(item))
    return result


def _present(item: dict) -> dict:
    identifier = item["id"]
    metadata = _STUDIES.get(identifier, {})
    return {
        **item,
        "art": metadata.get("art", "generic"),
        "category": metadata.get("category", "Software / Exploration"),
        "summary": metadata.get("summary", str(Markup(item.get("short_desc", "")).striptags())),
        "description": metadata.get("description", str(Markup(item.get("short_desc", "")).striptags())),
        "role": metadata.get("role", "Design / Development"),
        "medium": metadata.get("medium", "Software"),
        "year": metadata.get("year", "Selected work"),
        "chapters": metadata.get("chapters", []),
        "links": metadata.get("links", []),
        "href": f"/work/{identifier}",
        "art_caption": "Original visual study",
    }


def selected_work(items: list[dict]) -> list[dict]:
    selected = []
    for identifier in ("polydiff", "curve-explorer", "karchive", "zaychess"):
        match = next((item for item in items if item["id"] == identifier), None)
        if match is not None:
            selected.append(match)
    for item in items:
        if len(selected) == 4:
            break
        if item not in selected:
            selected.append(item)
    return selected
