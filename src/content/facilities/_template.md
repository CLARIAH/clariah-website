---
# Copy to <id>.md (files starting with _ are ignored). See docs/data-model.md.
name: "Name of the facility"
kind: research-environment    # research-environment | infrastructure-service | repository | catalogue | dataset
activities: [analyzing]       # TaDiRaH: capturing | creating | enriching | analyzing | interpreting | storing | disseminating
access: open                  # optional: open | login | restricted
same_as: []                   # optional: same entity elsewhere (knowledge base URI, tools.clariah.nl, SSH Open Marketplace)
status: active                # draft | active | deprecated | retired
last_reviewed: 2026-12-04
category: thematic            # thematic | generic | discovery
hosts: [kb]                   # organisation ids (src/content/organisations)
domain: "Text and historical sources"   # optional
summary: "One sentence: what it is."
can_do:
  - "What a researcher can do with it"
  - "Another thing"
url: "https://..."
order: 99
---
