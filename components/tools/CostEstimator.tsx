"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ToolContactForm from "@/components/tools/ToolContactForm";
import ReportModal from "@/components/tools/ReportModal";
import ProjectScopeReport from "@/components/tools/reports/ProjectScopeReport";
import { useIsMobile } from "@/hooks/useIsMobile";
import { PRODUCTS, zar } from "@/lib/pricing";
import { CAMPAIGN, festivePrice, useFestive, openOffer } from "@/lib/festive";

interface Service {
  id: string;
  category: string;
  label: string;
  subLabel?: string;
  baseMin: number;
  baseMax: number;
  durationWeeks: number;
  complexity: number;
}

// Prices come from the one site-wide price list (lib/pricing.ts).
const SERVICES: Service[] = PRODUCTS.filter((p) => p.id !== "advisory-session").map((p) => ({
  id: p.id,
  category: p.category,
  label: p.label,
  subLabel: p.subLabel + (p.monthly ? " · per month" : ""),
  baseMin: p.min,
  baseMax: p.max,
  durationWeeks: p.durationWeeks,
  complexity: p.complexity,
}));

const CATEGORIES = ["Website", "Brand", "Documentation", "Marketing", "Support"];
const COMPLEXITY_LABELS = ["", "Starter", "Professional", "Premium", "Enterprise"];
const COMPLEXITY_COLORS = ["", "var(--text-subtle)", "#dfff00", "var(--orange-ink)", "var(--red-ink)"];

const formatZAR = zar;

export default function CostEstimator() {
  const isMobile = useIsMobile();
  const { campaign } = useFestive();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [showForm, setShowForm] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectedServices = SERVICES.filter((s) => selected.has(s.id));
  const visibleServices = activeCategory === "All" ? SERVICES : SERVICES.filter(s => s.category === activeCategory);

  const { totalMin, totalMax, totalWeeks, complexityLevel } = useMemo(() => {
    if (selectedServices.length === 0)
      return { totalMin: 0, totalMax: 0, totalWeeks: 0, complexityLevel: 0 };
    const totalMin = selectedServices.reduce((s, x) => s + x.baseMin, 0);
    const totalMax = selectedServices.reduce((s, x) => s + x.baseMax, 0);
    const totalWeeks = Math.ceil(selectedServices.reduce((s, x) => s + x.durationWeeks * 0.6, 0));
    const avgComplexity = selectedServices.reduce((s, x) => s + x.complexity, 0) / selectedServices.length;
    const complexityLevel = Math.min(4, Math.round(avgComplexity + (selectedServices.length > 4 ? 1 : 0)));
    return { totalMin, totalMax, totalWeeks, complexityLevel };
  }, [selectedServices]);

  const contactParams = selectedServices.map((s) => s.label).join(", ");

  const categories = [...new Set(selectedServices.map(s => s.category))];
  const hasWebsite = categories.includes("Website");
  const hasBrand = categories.includes("Brand");
  const hasDocumentation = categories.includes("Documentation");
  const hasMarketing = categories.includes("Marketing");
  const isMulti = categories.length >= 3;
  const complexityLabel = COMPLEXITY_LABELS[complexityLevel] || "Custom";

  let advisoryLine1 = "";
  let advisoryLine2 = "";

  if (hasWebsite && hasBrand) {
    advisoryLine1 = "Your website and brand identity are in scope together — the right combination. Always finalise your brand before website design begins. Colours, typography, and logo must be locked first — a website built without a defined visual system will need redesigning once the brand is finalised. That's avoidable cost.";
  } else if (hasWebsite) {
    advisoryLine1 = "Your website is the single most-visited touchpoint in any client's journey. Most prospects visit your site before accepting a call or reading a proposal. A professionally designed website answers the question every prospect is quietly asking: 'Can I trust this business?'";
  } else if (hasBrand) {
    advisoryLine1 = "Brand identity is the foundation every other asset is built on. A professional logo, defined colour palette, and clear visual system mean every touchpoint — website, documents, social profiles — reinforces the same impression. Without it, every asset works in isolation. With it, they compound.";
  } else if (hasDocumentation) {
    advisoryLine1 = "Professional documentation is frequently the deciding factor in B2B sales — not the meeting, not the pitch, but the document that gets forwarded. Having it in place means you're ready to respond to opportunities the moment they appear.";
  } else {
    advisoryLine1 = "Every service in this scope is an investment in your business infrastructure. The assets you build here will represent your business for years, open doors, and generate returns that compound over time.";
  }

  if (isMulti) {
    advisoryLine2 = "Multiple deliverables in scope together compound in value — a brand that works, a website that converts, and documentation that closes deals are more powerful as a system than individually. Businesses that invest holistically consistently win business others lose to less-qualified competitors who simply look more established.";
  } else if (hasMarketing) {
    advisoryLine2 = "Marketing assets perform at full potential only when a solid brand and digital foundation is in place. Fix the brand and website first — then activate marketing. This sequence is what separates businesses that grow from those that spend without return.";
  } else if (complexityLevel >= 3) {
    advisoryLine2 = `At ${complexityLabel} level, execution quality is what separates a good project from one that genuinely moves your business forward. This means strategic input at the brief stage, structured revision rounds, and senior attention to every deliverable. Budget the time for this — rushing a project at this scope almost always requires an expensive second pass within 12 months.`;
  } else {
    advisoryLine2 = "A focused scope like this is often more strategic than a large one. Knowing exactly what to build — and not adding scope prematurely — means your investment goes further, delivery is faster, and the result is coherent.";
  }

  return (
    <div style={{ background: "var(--bg-primary)", paddingTop: 64 }}>

      {/* Hero */}
      <section className="section noise-overlay" style={{ background: "var(--bg-secondary)" }}>
        <div className="section-inner">
          <div className="accent-line">
            <span className="label-mono">Project Cost Estimator</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? "3rem" : "4rem", alignItems: "end" }}>
            <div>
              <h1 className="display-xl" style={{ marginBottom: "1.5rem" }}>
                Build Your<br />Project Scope.
              </h1>
              <p style={{ color: "var(--text-muted)", lineHeight: 1.9, fontSize: "0.9375rem", maxWidth: "34rem" }}>
                Select the services you need and your investment range updates in real time. Think of it like a project configurator — add, remove, and adjust until the scope feels right.
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
              {[
                { label: "All ranges are indicative", desc: "Final pricing confirmed after a discovery session" },
                { label: "No commitment required", desc: "Explore freely before reaching out" },
                { label: "Fixed-price projects", desc: "We agree on scope and price upfront, no hourly billing" },
              ].map(item => (
                <div key={item.label} style={{ display: "flex", gap: "1rem", padding: "1rem 1.25rem", background: "rgba(var(--ink-rgb),0.03)", borderRadius: 10, border: "1px solid rgba(var(--ink-rgb),0.06)" }}>
                  <span style={{ color: "var(--accent)", flexShrink: 0, marginTop: "0.1rem" }}>◎</span>
                  <div>
                    <div style={{ fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.2rem" }}>{item.label}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.5 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-inner">
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 380px", gap: "3rem", alignItems: "start" }}>

            {/* Service selector */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h2 style={{ fontWeight: 700, fontSize: "1rem" }}>Select Services</h2>
                {selected.size > 0 && (
                  <button
                    onClick={() => setSelected(new Set())}
                    style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.6rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(var(--ink-rgb),0.3)", background: "none", border: "none", cursor: "pointer" }}
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Category filter tabs */}
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.75rem" }}>
                {["All", ...CATEGORIES].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    style={{
                      padding: "0.45rem 1rem", borderRadius: 999, fontSize: "0.72rem",
                      fontFamily: "var(--font-geist-mono)", letterSpacing: "0.08em", textTransform: "uppercase",
                      background: activeCategory === cat ? "var(--accent)" : "rgba(var(--ink-rgb),0.04)",
                      border: activeCategory === cat ? "none" : "1px solid rgba(var(--ink-rgb),0.08)",
                      color: activeCategory === cat ? "#000" : "rgba(var(--ink-rgb),0.45)",
                      cursor: "pointer", transition: "all 0.2s", fontWeight: activeCategory === cat ? 700 : 400,
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0.75rem" }}>
                <AnimatePresence>
                  {visibleServices.map((service) => {
                    const isSelected = selected.has(service.id);
                    return (
                      <motion.button
                        key={service.id}
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.18 }}
                        onClick={() => toggle(service.id)}
                        data-cursor="SELECT"
                        style={{
                          textAlign: "left", padding: "1.25rem 1.375rem", borderRadius: 12,
                          background: isSelected ? "rgba(var(--accent-rgb),0.06)" : "rgba(var(--ink-rgb),0.025)",
                          border: isSelected ? "1px solid rgba(var(--accent-rgb),0.45)" : "1px solid rgba(var(--ink-rgb),0.07)",
                          cursor: "pointer", transition: "border-color 0.2s, background 0.2s",
                          boxShadow: isSelected ? "0 0 20px rgba(var(--accent-rgb),0.06)" : "none",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem", marginBottom: "0.75rem" }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.55rem", letterSpacing: "0.12em", textTransform: "uppercase", color: isSelected ? "var(--accent)" : "rgba(var(--ink-rgb),0.25)", marginBottom: "0.3rem" }}>{service.category}</div>
                            <div style={{ fontWeight: 600, fontSize: "0.875rem", lineHeight: 1.3, color: "var(--text)" }}>{service.label}</div>
                            {service.subLabel && (
                              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem", lineHeight: 1.4 }}>{service.subLabel}</div>
                            )}
                          </div>
                          <div style={{
                            width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: "0.7rem", fontWeight: 700,
                            background: isSelected ? "var(--accent)" : "rgba(var(--ink-rgb),0.05)",
                            color: isSelected ? "#000" : "rgba(var(--ink-rgb),0.3)",
                            border: isSelected ? "none" : "1px solid rgba(var(--ink-rgb),0.1)",
                            transition: "all 0.2s",
                          }}>
                            {isSelected ? "✓" : "+"}
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                          <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.72rem", fontWeight: 700, color: isSelected ? "var(--accent)" : "rgba(var(--ink-rgb),0.35)" }}>
                            {service.baseMin === service.baseMax ? formatZAR(service.baseMin) : <>{formatZAR(service.baseMin)} – {formatZAR(service.baseMax)}</>}
                          </div>
                          {service.id === "multi" && (
                            <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.5rem", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700, color: "#000", background: "var(--accent)", padding: "0.15rem 0.4rem", borderRadius: 3, flexShrink: 0 }}>
                              Most popular
                            </div>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Guide note */}
              <div style={{ marginTop: "2rem", padding: "1.25rem 1.5rem", background: "rgba(var(--ink-rgb),0.02)", border: "1px solid rgba(var(--ink-rgb),0.06)", borderRadius: 12 }}>
                <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.6rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(var(--ink-rgb),0.25)", marginBottom: "0.75rem" }}>How to use this tool</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {[
                    "Select every service you think you might need — you can always narrow it down later.",
                    "Use the category filters to browse by type (Website, Brand, etc.).",
                    "The summary panel on the right updates live with your total range and timeline.",
                    "When you're happy with the scope, click 'Get An Exact Quote' to kick off a real conversation.",
                  ].map((tip, i) => (
                    <div key={i} style={{ display: "flex", gap: "0.625rem", alignItems: "flex-start" }}>
                      <span style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.6rem", color: "var(--accent)", flexShrink: 0, marginTop: "0.1rem" }}>0{i + 1}</span>
                      <span style={{ fontSize: "0.78rem", color: "rgba(var(--ink-rgb),0.4)", lineHeight: 1.6 }}>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary panel */}
            <div style={{ position: isMobile ? "static" : "sticky", top: 88 }}>
              <div style={{ background: "var(--bg-card)", border: "1px solid rgba(var(--ink-rgb),0.09)", borderRadius: 16, overflow: "hidden" }}>
                <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid rgba(var(--ink-rgb),0.06)", background: "rgba(var(--accent-rgb),0.03)" }}>
                  <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.58rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--accent)" }}>Project Summary</div>
                </div>

                <div style={{ padding: "1.5rem" }}>
                  <AnimatePresence mode="wait">
                    {selectedServices.length === 0 ? (
                      <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ textAlign: "center", padding: "2.5rem 1rem" }}
                      >
                        <div style={{ fontSize: "2.5rem", color: "var(--accent)", opacity: 0.25, marginBottom: "1rem" }}>◈</div>
                        <p style={{ fontSize: "0.82rem", color: "rgba(var(--ink-rgb),0.3)", lineHeight: 1.7 }}>
                          Select services on the left to see your investment range and timeline.
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="summary"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
                      >
                        {/* Investment */}
                        <div style={{ padding: "1.25rem", background: "rgba(var(--accent-rgb),0.05)", border: "1px solid rgba(var(--accent-rgb),0.15)", borderRadius: 12 }}>
                          <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.58rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(var(--ink-rgb),0.35)", marginBottom: "0.75rem" }}>Investment Range</div>
                          <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "1.75rem", fontWeight: 900, color: "var(--accent)", lineHeight: 1, marginBottom: "0.3rem" }}>{formatZAR(totalMin)}</div>
                          <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.82rem", color: "rgba(var(--ink-rgb),0.4)" }}>to {formatZAR(totalMax)}</div>
                        </div>

                        {/* 2027 New Business Owner campaign */}
                        {campaign && (
                          <div className="festive-quote" style={{ padding: "1.1rem 1.25rem", borderRadius: 12, border: "1px solid rgba(214,40,57,0.35)", background: "linear-gradient(135deg, rgba(214,40,57,0.12), rgba(22,120,74,0.10))" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: "0.6rem" }}>
                              <span style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.56rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--festive-red-ink)" }}>🎁 {CAMPAIGN.name}</span>
                              <span style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.56rem", letterSpacing: "0.1em", color: "rgba(var(--ink-rgb),0.5)" }}>−10%</span>
                            </div>
                            <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "1.35rem", fontWeight: 900, color: "var(--text)", lineHeight: 1.1 }}>
                              {formatZAR(festivePrice(totalMin))} <span style={{ fontSize: "0.8rem", fontWeight: 500, color: "rgba(var(--ink-rgb),0.5)" }}>to {formatZAR(festivePrice(totalMax))}</span>
                            </div>
                            <div style={{ fontSize: "0.74rem", color: "rgba(var(--ink-rgb),0.7)", marginTop: "0.45rem", lineHeight: 1.5 }}>
                              {hasWebsite ? "Plus free hosting and a free domain for your first year." : "Add a website and get hosting and a domain free for a year."}
                            </div>
                            <button onClick={() => openOffer("estimator")} style={{ marginTop: "0.6rem", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: "0.72rem", fontWeight: 600, color: "var(--text)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                              Offer details · ends {CAMPAIGN.endsLabel}
                            </button>
                          </div>
                        )}

                        {/* Timeline + Complexity */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                          <div style={{ padding: "1rem", background: "rgba(var(--ink-rgb),0.03)", border: "1px solid rgba(var(--ink-rgb),0.07)", borderRadius: 10 }}>
                            <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.55rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(var(--ink-rgb),0.3)", marginBottom: "0.5rem" }}>Timeline</div>
                            <div style={{ fontWeight: 800, fontSize: "1.4rem", fontFamily: "var(--font-geist-mono)", color: "var(--text)", lineHeight: 1 }}>{totalWeeks}</div>
                            <div style={{ fontSize: "0.7rem", color: "rgba(var(--ink-rgb),0.35)", marginTop: "0.2rem" }}>week{totalWeeks !== 1 ? "s" : ""}</div>
                          </div>
                          <div style={{ padding: "1rem", background: "rgba(var(--ink-rgb),0.03)", border: "1px solid rgba(var(--ink-rgb),0.07)", borderRadius: 10 }}>
                            <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.55rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(var(--ink-rgb),0.3)", marginBottom: "0.5rem" }}>Complexity</div>
                            <div style={{ fontWeight: 700, fontSize: "0.82rem", color: COMPLEXITY_COLORS[complexityLevel] || "var(--accent)", lineHeight: 1.2 }}>{COMPLEXITY_LABELS[complexityLevel] || "Custom"}</div>
                          </div>
                        </div>

                        {/* Selected list */}
                        <div>
                          <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.58rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(var(--ink-rgb),0.3)", marginBottom: "0.875rem" }}>
                            Included ({selectedServices.length})
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                            {selectedServices.map((s) => (
                              <div key={s.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: 1, minWidth: 0 }}>
                                  <span style={{ color: "var(--accent)", fontSize: "0.65rem", flexShrink: 0 }}>✓</span>
                                  <span style={{ fontSize: "0.78rem", color: "rgba(var(--ink-rgb),0.55)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.label}</span>
                                </div>
                                <button
                                  onClick={() => toggle(s.id)}
                                  style={{ background: "none", border: "none", color: "rgba(var(--ink-rgb),0.2)", cursor: "pointer", fontSize: "0.7rem", flexShrink: 0, padding: "0.1rem 0.2rem" }}
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* ── Inline advisory ── */}
                        {advisoryLine1 && (
                          <div style={{ padding: "1.125rem 1.25rem", background: "rgba(var(--accent-rgb),0.03)", border: "1px solid rgba(var(--accent-rgb),0.12)", borderRadius: 10 }}>
                            <div style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.52rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--accent)", marginBottom: "0.625rem" }}>
                              Our Take
                            </div>
                            <p style={{ fontSize: "0.75rem", color: "rgba(var(--ink-rgb),0.55)", lineHeight: 1.8, margin: "0 0 0.625rem" }}>{advisoryLine1}</p>
                            {advisoryLine2 && (
                              <p style={{ fontSize: "0.75rem", color: "rgba(var(--ink-rgb),0.45)", lineHeight: 1.8, margin: 0 }}>{advisoryLine2}</p>
                            )}
                          </div>
                        )}

                        <div style={{ borderTop: "1px solid rgba(var(--ink-rgb),0.07)", paddingTop: "1.25rem" }}>
                          <p style={{ fontSize: "0.72rem", color: "rgba(var(--ink-rgb),0.3)", lineHeight: 1.7, marginBottom: "1.25rem" }}>
                            Indicative ranges only. Final pricing confirmed after a discovery session.
                          </p>
                          <button
                            onClick={() => setShowForm(true)}
                            className="btn-accent"
                            style={{ display: "block", width: "100%", textAlign: "center", fontSize: "0.8rem", padding: "0.875rem 1rem" }}
                            data-cursor="START"
                          >
                            Get An Exact Quote →
                          </button>
                          <button
                            onClick={() => setShowReport(true)}
                            className="btn-outline"
                            style={{ display: "block", width: "100%", textAlign: "center", fontSize: "0.75rem", padding: "0.75rem 1rem", marginTop: "0.5rem" }}
                          >
                            ↓ Download Scope Report
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {selectedServices.length > 0 && showForm && (
        <section className="section noise-overlay" style={{ background: "var(--bg-secondary)" }} id="estimator-form">
          <div className="section-inner" style={{ maxWidth: "52rem" }}>
            <div className="accent-line">
              <span className="label-mono">Get Your Exact Quote</span>
            </div>
            <h2 className="display-xl" style={{ maxWidth: "16ch", marginBottom: "1rem" }}>
              Let&apos;s Confirm<br />Your Scope.
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.8, marginBottom: "0.5rem" }}>
              Your selected scope: <span style={{ color: "rgba(var(--ink-rgb),0.7)" }}>{selectedServices.map(s => s.label).join(", ")}</span>
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.8, marginBottom: "2.5rem" }}>
              Estimated range: <span style={{ color: "var(--accent)", fontWeight: 700 }}>{formatZAR(totalMin)} – {formatZAR(totalMax)}</span> over <span style={{ color: "var(--accent)", fontWeight: 700 }}>{totalWeeks} week{totalWeeks !== 1 ? "s" : ""}</span>
            </p>
            <ToolContactForm
              toolName="Project Cost Estimator"
              toolSummary={`Selected services: ${selectedServices.map(s => s.label).join(", ")}. Estimated investment: ${formatZAR(totalMin)} – ${formatZAR(totalMax)}. Timeline: ${totalWeeks} week(s).${campaign ? ` ${CAMPAIGN.name} offer applied: ${formatZAR(festivePrice(totalMin))} – ${formatZAR(festivePrice(totalMax))} after 10% off${hasWebsite ? ", plus free hosting and domain for 1 year" : ""}.` : ""}`}
              summaryLabel={`Estimated: ${formatZAR(totalMin)} – ${formatZAR(totalMax)} · ${totalWeeks} week${totalWeeks !== 1 ? "s" : ""}`}
              onReset={() => { setSelected(new Set()); setShowForm(false); }}
            />
          </div>
        </section>
      )}

      <ReportModal
        isOpen={showReport}
        onClose={() => setShowReport(false)}
        title="Project Scope Report"
      >
        <ProjectScopeReport
          services={selectedServices}
          totalMin={totalMin}
          totalMax={totalMax}
          totalWeeks={totalWeeks}
          complexityLevel={complexityLevel}
        />
      </ReportModal>
    </div>
  );
}
