# E03 — Codex Core Source Audit Baseline

**Upstream records:** EV-002, EV-003, EV-004, EV-012, and EV-013  
**Evidence level:** `SOURCE_VERIFIED` for the pinned public source tree; `UNVERIFIED` for runtime behavior and binary provenance  
**Public status:** sanitized summary; no upstream source, binary, symbol dump, or generated protocol dump is redistributed.

## Version anchor

The audit pins the upstream source to tag `rust-v0.171.0-alpha.13.2` and commit `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69`, tree `9d0164b9e553af39704d2700bf3cc0c826a688ba`. The cloned source was clean and detached at that commit. The installed desktop binary reported the same product-version string and strong local metadata similarity, but build-equivalence evidence is insufficient to prove it came bit-for-bit from that commit.

The documented host at audit time lacked Rust/Cargo/MSVC build components and had no ready offline dependency cache. No `cargo fetch`, `cargo check`, `cargo build`, Core patch, or Codex installation modification was performed.

## Source-level findings

- Current persisted response items do not carry an EvolveTask `DIALOGUE` versus `WORK` region field. Existing retention and metadata flags do not implement task-region isolation.
- Tool call and output items form an atomic pair in the inspected normalization path; violating that pair risks invalid history.
- Multiple compaction routes exist: local, remote, asynchronous/background, manual, and token-budget reset. All require separate review; changing only prompt projection would miss inputs captured or installed elsewhere.
- The inspected compaction replacement path updates live history before persistence completes, and a persistence failure is not reliably propagated as failure to the caller. The proposed `EVT-R01` repair is design-only.
- Model-visible input, WorkStore state, context projection, and MCP tool return are distinct observability planes. A shared context hash cannot substitute for evidence of model-visible delivery.
- The source uses a coarse byte-based token estimate in places; there is no demonstrated exact per-region tokenizer or provider cache attribution.

## Open gaps

All proposed Core patches (`EVT-P01` through `EVT-P04`, `EVT-R01`, and `EVT-R02`) remain unimplemented and unrun. The first planned Core-side proof of concept is `EVT-P01`, after an adapter-only POC and fulfillment of the safety preconditions; the final strict compaction guarantee still requires `EVT-P03` and checkpoint consistency.

