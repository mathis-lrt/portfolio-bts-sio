import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const logoPath = path.join(ROOT, "assets", "logo_MARL.png");
const logoDataUri = `data:image/png;base64,${fs.readFileSync(logoPath).toString("base64")}`;

const screenshotArg = process.argv[2];
let portServiceScreenshotHtml = `
  <div class="screenshot-placeholder">
    <div class="screenshot-placeholder-badge">Aperçu de l'interface — Emplacement réservé</div>
    <p>Capture d'écran du service de demande et validation de réservation de ports à intégrer prochainement.</p>
  </div>
`;

if (screenshotArg && fs.existsSync(screenshotArg)) {
  const ext = path.extname(screenshotArg).toLowerCase().replace(".", "") || "png";
  const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : "image/png";
  const imgUri = `data:${mime};base64,${fs.readFileSync(screenshotArg).toString("base64")}`;
  portServiceScreenshotHtml = `
    <figure class="screenshot-frame">
      <img src="${imgUri}" alt="Interface du service de demande de réservation de ports" />
      <figcaption>Interface du service interne de demande et de validation administrateur des réservations de ports.</figcaption>
    </figure>
  `;
}

const TOTAL_PAGES = 7;

const pageChrome = (pageNum, sectionLabel = "") => `
  <svg class="marl-bg-svg" viewBox="0 0 794 1123" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="bgGrad-${pageNum}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#dfeff3" />
        <stop offset="45%" stop-color="#f7fbfc" />
        <stop offset="100%" stop-color="#d8ecf1" />
      </linearGradient>
      <linearGradient id="waveGrad-${pageNum}" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#7ec3d4" stop-opacity="0.32" />
        <stop offset="100%" stop-color="#0ea5a3" stop-opacity="0.16" />
      </linearGradient>
    </defs>
    <rect width="794" height="1123" fill="url(#bgGrad-${pageNum})" />
    <!-- Circuit lines top right -->
    <g stroke="#9dc9d6" stroke-width="1.2" fill="none" opacity="0.55">
      <path d="M560 0 V38 L595 73 H794" />
      <path d="M635 0 V24 L662 51 H794" />
      <path d="M510 0 V56 L548 94 H710" />
      <circle cx="710" cy="94" r="3" fill="#9dc9d6" />
      <circle cx="595" cy="73" r="2.5" fill="#9dc9d6" />
    </g>
    <!-- Circuit lines bottom left -->
    <g stroke="#9dc9d6" stroke-width="1.2" fill="none" opacity="0.45">
      <path d="M0 980 H110 L145 1015 V1123" />
      <path d="M0 1030 H75 L105 1060 V1123" />
      <circle cx="110" cy="980" r="3" fill="#9dc9d6" />
    </g>
    <!-- Soft MARL diagonal waves bottom right -->
    <path d="M0 1050 Q 340 1020 794 875 L 794 1123 L 0 1123 Z" fill="url(#waveGrad-${pageNum})" />
    <path d="M160 1123 Q 500 1015 794 935 L 794 1123 Z" fill="#0ea5a3" opacity="0.09" />
  </svg>
  ${
    pageNum > 1
      ? `
      <header class="doc-running-header">
        <span class="running-tag">MARL Digital Services — Dossier Technique</span>
        <span class="running-section">${sectionLabel}</span>
      </header>
      <footer class="doc-footer">
        <span class="footer-meta">Laboratoire de virtualisation Proxmox VE • Document technique</span>
        <div class="footer-right">
          <img class="footer-logo" src="${logoDataUri}" alt="MARL Digital Services" />
          <span class="page-pill">${pageNum}/${TOTAL_PAGES}</span>
        </div>
      </footer>
    `
      : ""
  }
`;

const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Dossier Technique — Laboratoire de Virtualisation Proxmox VE | MARL Digital Services</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    html, body {
      margin: 0;
      padding: 0;
      font-family: "Segoe UI", "Calibri", Arial, sans-serif;
      color: #1e293b;
      background: #ffffff;
    }

    .page-sheet {
      position: relative;
      width: 210mm;
      height: 297mm;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }

    .page-sheet:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    .marl-bg-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      pointer-events: none;
    }

    .page-inner {
      position: relative;
      z-index: 2;
      height: 100%;
      padding: 20mm 16mm 22mm 16mm;
      display: flex;
      flex-direction: column;
    }

    /* Running header & footer for pages 2..N */
    .doc-running-header {
      position: absolute;
      top: 9mm;
      left: 16mm;
      right: 16mm;
      z-index: 3;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 8.5pt;
      color: #475569;
      border-bottom: 1px solid rgba(14, 165, 163, 0.25);
      padding-bottom: 3mm;
    }

    .running-tag {
      font-weight: 700;
      color: #0b7c7a;
      letter-spacing: 0.02em;
    }

    .running-section {
      font-weight: 600;
      color: #475569;
    }

    .doc-footer {
      position: absolute;
      bottom: 7mm;
      left: 16mm;
      right: 16mm;
      z-index: 3;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .footer-meta {
      font-size: 8pt;
      color: #475569;
      font-weight: 600;
    }

    .footer-right {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(255, 255, 255, 0.85);
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid rgba(15, 23, 42, 0.08);
    }

    .footer-logo {
      height: 22px;
      width: auto;
      display: block;
    }

    .page-pill {
      background: #dcdfe2;
      color: #1e293b;
      font-size: 8.5pt;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
    }

    /* Cover page */
    .cover-inner {
      padding: 24mm 18mm 22mm 18mm;
      justify-content: space-between;
    }

    .cover-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .cover-logo {
      width: 195px;
      height: auto;
      display: block;
    }

    .cover-doc-type {
      background: #dcdfe2;
      color: #1e293b;
      font-weight: 800;
      font-size: 9pt;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 8px 16px;
      border-radius: 999px;
    }

    .cover-hero {
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(14, 165, 163, 0.25);
      border-radius: 26px;
      padding: 28px 30px;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
    }

    .cover-kicker {
      display: inline-block;
      background: rgba(14, 165, 163, 0.14);
      color: #0b7c7a;
      border: 1px solid rgba(14, 165, 163, 0.30);
      font-weight: 800;
      font-size: 9pt;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 6px 14px;
      border-radius: 999px;
      margin-bottom: 14px;
    }

    .cover-hero h1 {
      margin: 0 0 14px;
      font-size: 25pt;
      line-height: 1.15;
      color: #0f172a;
      font-weight: 900;
      letter-spacing: -0.02em;
    }

    .cover-subtitle {
      margin: 0;
      font-size: 11.5pt;
      line-height: 1.5;
      color: #475569;
    }

    .cover-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 20px;
    }

    .cover-tag {
      background: #92c7d7;
      color: #0f172a;
      font-weight: 700;
      font-size: 9pt;
      padding: 6px 13px;
      border-radius: 999px;
    }

    .cover-meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }

    .meta-card {
      background: rgba(146, 199, 215, 0.42);
      border: 1px solid rgba(14, 165, 163, 0.22);
      border-radius: 18px;
      padding: 13px 16px;
    }

    .meta-label {
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #0b7c7a;
      font-weight: 800;
      margin-bottom: 4px;
    }

    .meta-value {
      font-size: 10pt;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.35;
    }

    .confidential-banner {
      background: rgba(255, 255, 255, 0.88);
      border-left: 5px solid #0ea5a3;
      border-radius: 12px;
      padding: 11px 16px;
      font-size: 9pt;
      color: #334155;
      line-height: 1.45;
    }

    /* Section pill title matching MARL slides */
    .section-pill-wrap {
      display: flex;
      justify-content: center;
      margin-bottom: 14px;
    }

    .section-pill {
      background: #dcdfe2;
      color: #0f172a;
      font-weight: 900;
      font-size: 14.5pt;
      padding: 8px 28px;
      border-radius: 999px;
      letter-spacing: -0.01em;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
    }

    /* MARL content blocks */
    .marl-card {
      background: rgba(146, 199, 215, 0.40);
      border: 1px solid rgba(14, 165, 163, 0.24);
      border-radius: 20px;
      padding: 15px 18px;
      margin-bottom: 12px;
    }

    .marl-card-white {
      background: rgba(255, 255, 255, 0.90);
      border: 1px solid rgba(15, 23, 42, 0.10);
      border-radius: 20px;
      padding: 15px 18px;
      margin-bottom: 12px;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.04);
    }

    .marl-card h2, .marl-card-white h2 {
      margin: 0 0 8px;
      font-size: 12pt;
      font-weight: 850;
      color: #0f172a;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .num-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: #0ea5a3;
      color: #ffffff;
      font-size: 9pt;
      font-weight: 800;
      flex: 0 0 auto;
    }

    p {
      margin: 0 0 8px;
      font-size: 9.8pt;
      line-height: 1.48;
      color: #1e293b;
    }

    p:last-child {
      margin-bottom: 0;
    }

    ul {
      margin: 4px 0 0;
      padding-left: 18px;
    }

    li {
      font-size: 9.6pt;
      line-height: 1.45;
      margin-bottom: 4px;
      color: #1e293b;
    }

    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 12px;
    }

    .grid-2 > .marl-card,
    .grid-2 > .marl-card-white {
      margin-bottom: 0;
    }

    .toc-list {
      list-style: none;
      padding: 0;
      margin: 4px 0 0;
      display: grid;
      gap: 7px;
    }

    .toc-list li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(255, 255, 255, 0.78);
      border-radius: 12px;
      padding: 7px 12px;
      margin: 0;
      font-weight: 700;
      font-size: 9.6pt;
    }

    .toc-page {
      background: #0ea5a3;
      color: #fff;
      font-size: 8.5pt;
      font-weight: 800;
      padding: 2px 9px;
      border-radius: 999px;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9pt;
      background: rgba(255, 255, 255, 0.94);
      border-radius: 12px;
      overflow: hidden;
    }

    th, td {
      border: 1px solid rgba(15, 23, 42, 0.14);
      padding: 7px 10px;
      text-align: left;
      vertical-align: top;
    }

    th {
      background: rgba(14, 165, 163, 0.16);
      color: #0f172a;
      font-weight: 800;
    }

    .status-confidential {
      display: inline-block;
      background: rgba(15, 23, 42, 0.08);
      color: #334155;
      font-weight: 800;
      font-size: 8pt;
      padding: 2px 8px;
      border-radius: 999px;
    }

    .diagram-box {
      background: rgba(255, 255, 255, 0.94);
      border: 1px solid rgba(14, 165, 163, 0.25);
      border-radius: 20px;
      padding: 12px 14px;
      margin-bottom: 12px;
    }

    .diagram-box svg {
      width: 100%;
      height: auto;
      display: block;
    }

    .screenshot-placeholder {
      border: 2px dashed rgba(14, 165, 163, 0.45);
      background: rgba(255, 255, 255, 0.72);
      border-radius: 16px;
      padding: 18px;
      text-align: center;
      margin-top: 8px;
    }

    .screenshot-placeholder-badge {
      display: inline-block;
      background: #dcdfe2;
      color: #0f172a;
      font-weight: 800;
      font-size: 8.5pt;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 6px;
    }

    .screenshot-placeholder p {
      font-size: 8.8pt;
      color: #475569;
    }

    .screenshot-frame {
      margin: 10px 0 0;
      padding: 8px;
      background: #fff;
      border: 1px solid rgba(15, 23, 42, 0.12);
      border-radius: 14px;
      text-align: center;
    }

    .screenshot-frame img {
      max-width: 100%;
      max-height: 68mm;
      object-fit: contain;
      border-radius: 8px;
      display: block;
      margin: 0 auto;
    }

    .screenshot-frame figcaption {
      margin-top: 6px;
      font-size: 8.3pt;
      color: #475569;
      font-style: italic;
    }
  </style>
</head>
<body>

  <!-- PAGE 1 : COUVERTURE -->
  <section class="page-sheet">
    ${pageChrome(1)}
    <div class="page-inner cover-inner">
      <div class="cover-top">
        <img class="cover-logo" src="${logoDataUri}" alt="MARL Digital Services" />
        <span class="cover-doc-type">Dossier Technique</span>
      </div>

      <div class="cover-hero">
        <span class="cover-kicker">Infrastructure • Virtualisation • Sécurité</span>
        <h1>Conception et déploiement d'un laboratoire de virtualisation sous Proxmox VE</h1>
        <p class="cover-subtitle">
          Documentation d'architecture et de mise en œuvre d'un environnement multi-utilisateurs cloisonné par
          <strong>Resource Pools</strong> et <strong>VLANs dédiés</strong>, routé par <strong>OPNsense</strong>,
          accessible à distance via <strong>WireGuard</strong> et enrichi de services mutualisés.
        </p>
        <div class="cover-tags">
          <span class="cover-tag">Proxmox VE</span>
          <span class="cover-tag">OPNsense (Inter-VLAN / WAN)</span>
          <span class="cover-tag">VPN WireGuard</span>
          <span class="cover-tag">Templates Debian 13</span>
          <span class="cover-tag">VM APT &amp; Réservation de ports</span>
        </div>
      </div>

      <div class="cover-meta-grid">
        <div class="meta-card">
          <div class="meta-label">Entreprise d'accueil</div>
          <div class="meta-value">MARL Digital Services</div>
        </div>
        <div class="meta-card">
          <div class="meta-label">Rédacteur</div>
          <div class="meta-value">Mathis Lauret--Pouvreau<br/>Alternant Technicien Système &amp; Réseaux</div>
        </div>
        <div class="meta-card">
          <div class="meta-label">Formation</div>
          <div class="meta-value">BTS SIO — Option SISR<br/>Lycée Gustave Eiffel</div>
        </div>
        <div class="meta-card">
          <div class="meta-label">Public &amp; Capacité</div>
          <div class="meta-value">Collaborateurs internes MARL<br/>Environ 20 comptes utilisateurs</div>
        </div>
      </div>

      <div class="confidential-banner">
        <strong>Mention de confidentialité réseau :</strong> Conformément aux règles de sécurité de MARL Digital Services,
        l'ensemble des informations d'adressage IP, des identifiants de VLAN, des ports exposés et des règles détaillées
        de pare-feu est volontairement classé <strong>confidentiel</strong> et n'apparaît pas dans ce document.
      </div>
    </div>
  </section>

  <!-- PAGE 2 : SOMMAIRE & CONTEXTE -->
  <section class="page-sheet">
    ${pageChrome(2, "Sommaire, Contexte & Objectifs")}
    <div class="page-inner">
      <div class="section-pill-wrap">
        <div class="section-pill">Sommaire &amp; Contexte</div>
      </div>

      <div class="marl-card">
        <h2><span class="num-badge">0</span> Sommaire du dossier technique</h2>
        <ul class="toc-list">
          <li><span>1. Contexte, besoin et objectifs du laboratoire</span><span class="toc-page">Page 2</span></li>
          <li><span>2. Architecture globale et schéma logique des flux</span><span class="toc-page">Page 3</span></li>
          <li><span>3. Hyperviseur Proxmox VE, pools, permissions &amp; templates</span><span class="toc-page">Page 4</span></li>
          <li><span>4. Segmentation VLAN, pare-feu OPNsense &amp; VPN WireGuard</span><span class="toc-page">Page 5</span></li>
          <li><span>5. Services mutualisés (VM APT &amp; réservation de ports)</span><span class="toc-page">Page 6</span></li>
          <li><span>6. Tests de validation, bilan et compétences BTS SIO SISR</span><span class="toc-page">Page 7</span></li>
        </ul>
      </div>

      <div class="grid-2">
        <div class="marl-card-white">
          <h2><span class="num-badge">1</span> Contexte du projet</h2>
          <p>
            Au sein de <strong>MARL Digital Services</strong>, les collaborateurs ont régulièrement besoin de tester des
            architectures systèmes, de valider des services réseau ou de reproduire des environnements techniques avant
            un déploiement en production.
          </p>
          <p>
            Pour répondre à ce besoin sans exposer l'infrastructure de production de l'entreprise, un serveur physique
            installé dans la <strong>baie informatique</strong> a été dédié à la création d'un <strong>laboratoire de virtualisation
            sous Proxmox VE</strong> pouvant accueillir environ <strong>20 utilisateurs internes</strong>.
          </p>
        </div>

        <div class="marl-card-white">
          <h2><span class="num-badge">2</span> Objectifs &amp; exigences</h2>
          <ul>
            <li><strong>Autonomie encadrée :</strong> permettre à chaque collaborateur de créer librement ses VMs dans son propre espace.</li>
            <li><strong>Cloisonnement strict :</strong> isoler chaque utilisateur via un <strong>Pool</strong> et un <strong>VLAN dédiés</strong>.</li>
            <li><strong>Déploiement rapide :</strong> fournir des templates prêts à l'emploi (ex. <strong>Debian 13</strong>).</li>
            <li><strong>Accès sécurisé :</strong> interface Web Proxmox VE accessible en interne et à distance via <strong>VPN WireGuard</strong>.</li>
            <li><strong>Mutualisation &amp; contrôle :</strong> offrir des services partagés (VM APT, OPNsense, réservation de ports validée par un admin).</li>
          </ul>
        </div>
      </div>

      <div class="marl-card">
        <h2><span class="num-badge">3</span> Périmètre et règles de confidentialité</h2>
        <p>
          Ce document décrit la méthodologie d'architecture, la logique de segmentation, les principes d'administration des
          droits et les services mutualisés mis en place. Pour préserver la sécurité du système d'information de l'entreprise,
          <strong>les plans d'adressage IP, numéros de VLAN, noms d'hôtes réels et règles réseau restent confidentiels</strong>.
        </p>
      </div>
    </div>
  </section>

  <!-- PAGE 3 : ARCHITECTURE & SCHEMA -->
  <section class="page-sheet">
    ${pageChrome(3, "Architecture Globale & Schéma des Flux")}
    <div class="page-inner">
      <div class="section-pill-wrap">
        <div class="section-pill">Architecture &amp; Schéma des Flux</div>
      </div>

      <div class="marl-card-white">
        <h2><span class="num-badge">4</span> Vue d'ensemble de l'infrastructure</h2>
        <p>
          L'infrastructure repose sur un <strong>serveur physique hébergé en baie</strong> exécutant l'hyperviseur
          <strong>Proxmox VE</strong>. La couche réseau interne est orchestrée par une instance <strong>OPNsense</strong>
          qui assure le routage inter-VLAN, le filtrage, la passerelle vers le WAN ainsi que l'accès distant chiffré via <strong>WireGuard</strong>.
        </p>
      </div>

      <div class="diagram-box">
        <svg viewBox="0 0 700 455" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="arrowTeal" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#0b7c7a" />
            </marker>
            <marker id="arrowSlate" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#334155" />
            </marker>
          </defs>

          <!-- Top layer: Users & WAN -->
          <rect x="20" y="14" width="215" height="66" rx="14" fill="#e6f4f7" stroke="#0ea5a3" stroke-width="1.6" />
          <text x="127" y="38" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">Utilisateurs Entreprise (~20)</text>
          <text x="127" y="55" text-anchor="middle" font-size="9.5" fill="#334155">Accès distant : VPN WireGuard</text>
          <text x="127" y="69" text-anchor="middle" font-size="9.5" fill="#334155">Interface Web Proxmox VE</text>

          <rect x="465" y="14" width="215" height="66" rx="14" fill="#f1f5f9" stroke="#64748b" stroke-width="1.6" />
          <text x="572" y="39" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">WAN / Internet</text>
          <text x="572" y="56" text-anchor="middle" font-size="9.5" fill="#475569">Sortie contrôlée &amp; NAT</text>
          <text x="572" y="70" text-anchor="middle" font-size="9" font-weight="700" fill="#0b7c7a">Adressage : [Confidentiel]</text>

          <!-- OPNsense core -->
          <rect x="215" y="112" width="270" height="64" rx="16" fill="#0ea5a3" />
          <text x="350" y="137" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff">Pare-feu &amp; Routeur OPNsense</text>
          <text x="350" y="154" text-anchor="middle" font-size="9.5" fill="#ecfeff">Routage Inter-VLAN • Accès WAN • VPN WireGuard</text>
          <text x="350" y="168" text-anchor="middle" font-size="8.8" fill="#ccfbf1">Règles &amp; ports : [Confidentiel]</text>

          <!-- Arrows top to OPNsense -->
          <path d="M127 80 V144 H212" fill="none" stroke="#0b7c7a" stroke-width="2" marker-end="url(#arrowTeal)" />
          <path d="M572 80 V144 H488" fill="none" stroke="#334155" stroke-width="2" marker-end="url(#arrowSlate)" />

          <!-- Proxmox Host container -->
          <rect x="16" y="202" width="668" height="240" rx="18" fill="#f8fbfc" stroke="#475569" stroke-width="1.6" stroke-dasharray="6 4" />
          <text x="34" y="224" font-size="11" font-weight="850" fill="#0f172a">Serveur Physique en Baie — Hyperviseur Proxmox VE</text>
          <text x="668" y="224" text-anchor="end" font-size="9" font-weight="700" fill="#0b7c7a">Templates (Debian 13...) • Réseau virtuel [Confidentiel]</text>

          <!-- Arrow OPNsense -> Proxmox -->
          <line x1="350" y1="176" x2="350" y2="236" stroke="#0b7c7a" stroke-width="2.2" marker-end="url(#arrowTeal)" />

          <!-- Shared Services Box -->
          <rect x="34" y="242" width="632" height="72" rx="14" fill="#92c7d7" fill-opacity="0.45" stroke="#0ea5a3" stroke-width="1.3" />
          <text x="48" y="261" font-size="10.5" font-weight="850" fill="#0f172a">VLAN Services Généraux Mutualisés [Confidentiel]</text>

          <rect x="48" y="270" width="185" height="34" rx="9" fill="#ffffff" stroke="#0ea5a3" stroke-width="1" />
          <text x="140" y="286" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">VM APT</text>
          <text x="140" y="298" text-anchor="middle" font-size="8.2" fill="#475569">Cache / miroir paquets Debian</text>

          <rect x="255" y="270" width="215" height="34" rx="9" fill="#ffffff" stroke="#0ea5a3" stroke-width="1" />
          <text x="362" y="286" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">Service Réservation de Ports</text>
          <text x="362" y="298" text-anchor="middle" font-size="8.2" fill="#475569">Demande user + validation admin</text>

          <rect x="492" y="270" width="160" height="34" rx="9" fill="#ffffff" stroke="#0ea5a3" stroke-width="1" />
          <text x="572" y="286" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0f172a">Autres Services</text>
          <text x="572" y="298" text-anchor="middle" font-size="8.2" fill="#475569">Outils communs du lab</text>

          <!-- User Pools & VLANs -->
          <rect x="34" y="334" width="194" height="92" rx="14" fill="#ffffff" stroke="#334155" stroke-width="1.3" />
          <rect x="34" y="334" width="194" height="24" rx="14" fill="#dcdfe2" />
          <text x="131" y="350" text-anchor="middle" font-size="9.8" font-weight="800" fill="#0f172a">Utilisateur 1</text>
          <text x="131" y="376" text-anchor="middle" font-size="9" font-weight="700" fill="#0b7c7a">Resource Pool dédié</text>
          <text x="131" y="392" text-anchor="middle" font-size="8.5" fill="#475569">VLAN dédié [Confidentiel]</text>
          <text x="131" y="408" text-anchor="middle" font-size="8.5" fill="#1e293b">VMs libres / Template Debian 13</text>

          <rect x="253" y="334" width="194" height="92" rx="14" fill="#ffffff" stroke="#334155" stroke-width="1.3" />
          <rect x="253" y="334" width="194" height="24" rx="14" fill="#dcdfe2" />
          <text x="350" y="350" text-anchor="middle" font-size="9.8" font-weight="800" fill="#0f172a">Utilisateur 2</text>
          <text x="350" y="376" text-anchor="middle" font-size="9" font-weight="700" fill="#0b7c7a">Resource Pool dédié</text>
          <text x="350" y="392" text-anchor="middle" font-size="8.5" fill="#475569">VLAN dédié [Confidentiel]</text>
          <text x="350" y="408" text-anchor="middle" font-size="8.5" fill="#1e293b">VMs libres / Template Debian 13</text>

          <rect x="472" y="334" width="194" height="92" rx="14" fill="#ffffff" stroke="#334155" stroke-width="1.3" />
          <rect x="472" y="334" width="194" height="24" rx="14" fill="#dcdfe2" />
          <text x="569" y="350" text-anchor="middle" font-size="9.8" font-weight="800" fill="#0f172a">... Utilisateur ~20</text>
          <text x="569" y="376" text-anchor="middle" font-size="9" font-weight="700" fill="#0b7c7a">Resource Pool dédié</text>
          <text x="569" y="392" text-anchor="middle" font-size="8.5" fill="#475569">VLAN dédié [Confidentiel]</text>
          <text x="569" y="408" text-anchor="middle" font-size="8.5" fill="#1e293b">VMs libres / Template Debian 13</text>

          <!-- Flow arrows from shared box to user boxes -->
          <line x1="131" y1="314" x2="131" y2="331" stroke="#0b7c7a" stroke-width="1.6" marker-end="url(#arrowTeal)" />
          <line x1="350" y1="314" x2="350" y2="331" stroke="#0b7c7a" stroke-width="1.6" marker-end="url(#arrowTeal)" />
          <line x1="569" y1="314" x2="569" y2="331" stroke="#0b7c7a" stroke-width="1.6" marker-end="url(#arrowTeal)" />
        </svg>
      </div>

      <div class="marl-card">
        <h2><span class="num-badge">5</span> Principes clés de l'architecture</h2>
        <ul>
          <li><strong>Cloisonnement par utilisateur :</strong> chaque collaborateur évolue dans son propre couple <em>Pool Proxmox + VLAN</em>.</li>
          <li><strong>Centralisation des flux :</strong> aucun trafic inter-VLAN ou vers le WAN ne contourne <strong>OPNsense</strong>.</li>
          <li><strong>Mutualisation intelligente :</strong> les services communs (VM APT, réservation de ports) évitent la redondance et encadrent la sécurité.</li>
        </ul>
      </div>
    </div>
  </section>

  <!-- PAGE 4 : PROXMOX VE, POOLS, PERMISSIONS & TEMPLATES -->
  <section class="page-sheet">
    ${pageChrome(4, "Proxmox VE : Utilisateurs, Permissions & Templates")}
    <div class="page-inner">
      <div class="section-pill-wrap">
        <div class="section-pill">Proxmox VE : Droits &amp; Templates</div>
      </div>

      <div class="marl-card-white">
        <h2><span class="num-badge">6</span> Hébergement et structuration Proxmox VE</h2>
        <p>
          L'hyperviseur <strong>Proxmox VE</strong> est déployé sur un serveur physique situé dans la <strong>baie de l'entreprise</strong>.
          Pour gérer efficacement une <strong>vingtaine de comptes utilisateurs</strong> tout en conservant une administration lisible,
          l'environnement a été structuré autour de <strong>Resource Pools</strong> nominatifs.
        </p>
        <p>
          Chaque collaborateur dispose ainsi de son propre pool logique, dans lequel toutes ses machines virtuelles sont regroupées.
          Cette organisation facilite la supervision des ressources consommées, la maintenance et l'isolation administrative.
        </p>
      </div>

      <div class="grid-2">
        <div class="marl-card">
          <h2><span class="num-badge">7</span> Gestion des comptes &amp; permissions</h2>
          <p>
            L'attribution des droits suit le <strong>principe du moindre privilège</strong> :
          </p>
          <ul>
            <li><strong>Portée restreinte au pool :</strong> les permissions d'un utilisateur sont limitées uniquement à son <em>Resource Pool</em> dédié.</li>
            <li><strong>Liberté de création :</strong> l'utilisateur peut créer, cloner, configurer, démarrer, arrêter ou supprimer n'importe quelle VM dans son pool.</li>
            <li><strong>Protection inter-utilisateurs :</strong> impossibilité de voir, modifier ou perturber les VMs d'un autre collaborateur.</li>
            <li><strong>Protection de l'hôte :</strong> aucun accès administrateur à la configuration système de l'hyperviseur ou aux ponts réseau physiques.</li>
          </ul>
        </div>

        <div class="marl-card">
          <h2><span class="num-badge">8</span> Templates prêts à l'emploi</h2>
          <p>
            Afin d'accélérer la mise en route des environnements de test, des <strong>templates de machines virtuelles</strong> ont été
            préparés et mis à disposition (notamment sous <strong>Debian 13</strong>).
          </p>
          <ul>
            <li><strong>Clonage instantané :</strong> évite de répéter une installation ISO complète pour chaque nouveau test.</li>
            <li><strong>Base homogène :</strong> configuration propre, à jour et optimisée pour l'environnement Proxmox (pilotes/outils adaptés).</li>
            <li><strong>Polyvalence :</strong> en complément des templates, les utilisateurs restent libres de créer d'autres types de VMs dans leur pool selon leurs besoins.</li>
          </ul>
        </div>
      </div>

      <div class="marl-card-white">
        <h2><span class="num-badge">9</span> Matrice synthétique des accès Proxmox</h2>
        <table>
          <thead>
            <tr>
              <th>Profil</th>
              <th>Périmètre d'accès</th>
              <th>Actions autorisées</th>
              <th>Restrictions appliquées</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Utilisateur (~20 comptes)</strong></td>
              <td>Resource Pool personnel + Interface Web Proxmox VE</td>
              <td>Créer/cloner des VMs (ex. Debian 13), utiliser la console, gérer le cycle de vie de ses VMs, rattacher à son VLAN dédié</td>
              <td>Aucun accès aux autres pools, aucun droit sur l'hôte Proxmox ni sur les VMs de services généraux</td>
            </tr>
            <tr>
              <td><strong>Administrateur</strong></td>
              <td>Infrastructure complète (Hôte, OPNsense, Pools, Services)</td>
              <td>Gestion des comptes, templates, VLANs, supervision, validation des réservations de ports</td>
              <td>Traçabilité des interventions et respect des règles de sécurité internes</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- PAGE 5 : RESEAU, OPNSENSE & WIREGUARD -->
  <section class="page-sheet">
    ${pageChrome(5, "Réseau, OPNsense & VPN WireGuard")}
    <div class="page-inner" style="padding-bottom: 19mm;">
      <div class="section-pill-wrap" style="margin-bottom: 10px;">
        <div class="section-pill">Réseau, OPNsense &amp; WireGuard</div>
      </div>

      <div class="marl-card" style="padding: 12px 16px; margin-bottom: 10px;">
        <h2><span class="num-badge">10</span> Confidentialité de l'architecture réseau</h2>
        <p style="margin-bottom: 4px;">
          <span class="status-confidential">CONFIDENTIEL — USAGE INTERNE MARL DIGITAL SERVICES</span>
        </p>
        <p style="font-size: 9.3pt;">
          Conformément aux exigences de sécurité de l'entreprise, les <strong>identifiants numériques des VLANs, plans d'adressage IPv4/IPv6,
          masques de sous-réseaux, passerelles et règles de filtrage détaillées</strong> ne sont pas publiés. Seuls les principes d'architecture sont décrits ci-dessous.
        </p>
      </div>

      <div class="grid-2" style="margin-bottom: 10px;">
        <div class="marl-card-white" style="padding: 12px 15px;">
          <h2><span class="num-badge">11</span> Segmentation par VLAN dédié</h2>
          <p style="font-size: 9.3pt;">
            Chaque utilisateur dispose d'un <strong>VLAN dédié</strong> associé à son espace de travail&nbsp;:
          </p>
          <ul>
            <li style="font-size: 9.1pt;"><strong>Isolation couche 2/3 :</strong> les VMs d'un collaborateur restent cloisonnées dans son domaine de diffusion.</li>
            <li style="font-size: 9.1pt;"><strong>Liberté de test :</strong> expérimentation réseau (DHCP, DNS, routage) sans impacter les autres utilisateurs.</li>
            <li style="font-size: 9.1pt;"><strong>Séparation des services :</strong> les services généraux communs résident dans une zone distincte contrôlée par OPNsense.</li>
          </ul>
        </div>

        <div class="marl-card-white" style="padding: 12px 15px;">
          <h2><span class="num-badge">12</span> Rôle du pare-feu OPNsense</h2>
          <p style="font-size: 9.3pt;">
            <strong>OPNsense</strong> constitue le point de passage central et maîtrisé du laboratoire&nbsp;:
          </p>
          <ul>
            <li style="font-size: 9.1pt;"><strong>Routeur inter-VLAN :</strong> assure le routage entre VLANs autorisés (notamment vers les services mutualisés) avec filtrage strict.</li>
            <li style="font-size: 9.1pt;"><strong>Accès au WAN :</strong> fournit la sortie Internet contrôlée (NAT) pour les mises à jour et tests externes.</li>
            <li style="font-size: 9.1pt;"><strong>Redirections encadrées :</strong> n'applique que les redirections de ports validées par un administrateur.</li>
          </ul>
        </div>
      </div>

      <div class="marl-card-white" style="padding: 12px 16px; margin-bottom: 10px;">
        <h2><span class="num-badge">13</span> Accès distant sécurisé via WireGuard &amp; Interface Web</h2>
        <ul>
          <li style="font-size: 9.2pt;"><strong>Tunnel VPN WireGuard :</strong> connexion distante chiffrée, rapide et légère vers le réseau du laboratoire depuis l'extérieur.</li>
          <li style="font-size: 9.2pt;"><strong>Portail Proxmox VE :</strong> une fois sur le réseau (en local ou via WireGuard), les utilisateurs accèdent à l'interface Web Proxmox VE pour gérer leurs VMs.</li>
        </ul>
      </div>

      <div class="marl-card" style="padding: 12px 16px; margin-bottom: 0;">
        <h2><span class="num-badge">14</span> Synthèse des zones réseau</h2>
        <table style="font-size: 8.6pt;">
          <thead>
            <tr>
              <th>Zone logique</th>
              <th>Rôle</th>
              <th>IP / VLAN</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Zone Administration / Proxmox</strong></td>
              <td>Administration de l'hyperviseur et de l'interface Web</td>
              <td><span class="status-confidential">Confidentiel</span></td>
            </tr>
            <tr>
              <td><strong>Zone Services Généraux</strong></td>
              <td>VM APT, service de réservation de ports et outils communs</td>
              <td><span class="status-confidential">Confidentiel</span></td>
            </tr>
            <tr>
              <td><strong>VLANs Utilisateurs (1 par user)</strong></td>
              <td>Environnements de test cloisonnés (~20 VLANs dédiés)</td>
              <td><span class="status-confidential">Confidentiel</span></td>
            </tr>
            <tr>
              <td><strong>VPN WireGuard &amp; WAN</strong></td>
              <td>Accès distant chiffré et passerelle Internet via OPNsense</td>
              <td><span class="status-confidential">Confidentiel</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- PAGE 6 : SERVICES GENERAUX & RESERVATION DE PORTS -->
  <section class="page-sheet">
    ${pageChrome(6, "Services Mutualisés & Réservation de Ports")}
    <div class="page-inner">
      <div class="section-pill-wrap">
        <div class="section-pill">Services Généraux &amp; Réservation de Ports</div>
      </div>

      <div class="grid-2">
        <div class="marl-card-white">
          <h2><span class="num-badge">15</span> VM APT (Cache / Miroir de paquets)</h2>
          <p>
            Une <strong>VM APT</strong> dédiée a été déployée en tant que service commun pour tous les utilisateurs du laboratoire.
            Elle agit comme un <strong>serveur de cache / proxy de paquets Debian</strong>.
          </p>
          <ul>
            <li><strong>Rôle technique :</strong> lorsqu'une VM (par exemple issue du template Debian 13) télécharge un paquet via <code>apt</code>, la VM APT le récupère une première fois puis le conserve en cache local.</li>
            <li><strong>Gain de performance :</strong> les installations et mises à jour suivantes sur les VMs des ~20 utilisateurs sont servies à la vitesse du réseau local.</li>
            <li><strong>Économie de bande passante :</strong> limite fortement les téléchargements redondants sur le lien WAN.</li>
          </ul>
        </div>

        <div class="marl-card-white">
          <h2><span class="num-badge">16</span> OPNsense &amp; autres services communs</h2>
          <p>
            En complément de la VM APT et du cœur réseau <strong>OPNsense</strong> (routage inter-VLAN, accès WAN, VPN WireGuard),
            d'autres services généraux mutualisés accompagnent les utilisateurs au quotidien :
          </p>
          <ul>
            <li><strong>OPNsense :</strong> socle central de connectivité, sécurité et accès distant.</li>
            <li><strong>Service de réservation de ports :</strong> gestion encadrée des redirections de ports vers les VMs.</li>
            <li><strong>Autres services internes :</strong> ressources techniques partagées facilitant les tests, la supervision ou le déploiement au sein du laboratoire.</li>
          </ul>
        </div>
      </div>

      <div class="marl-card">
        <h2><span class="num-badge">17</span> Service de demande de réservation de ports</h2>
        <p>
          Pour éviter que les utilisateurs n'aient à modifier eux-mêmes le pare-feu OPNsense — et pour prévenir tout conflit de ports
          ou exposition non maîtrisée — un <strong>service dédié de demande de réservation de ports</strong> a été mis en place :
        </p>

        <div class="diagram-box" style="margin-top: 8px; margin-bottom: 10px; padding: 10px;">
          <svg viewBox="0 0 680 86" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="wfArrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#0b7c7a" />
              </marker>
            </defs>
            <rect x="6" y="10" width="146" height="66" rx="12" fill="#e6f4f7" stroke="#0ea5a3" stroke-width="1.3" />
            <text x="79" y="32" text-anchor="middle" font-size="9.5" font-weight="850" fill="#0f172a">1. Demande User</text>
            <text x="79" y="48" text-anchor="middle" font-size="8.3" fill="#334155">Saisie du besoin de</text>
            <text x="79" y="60" text-anchor="middle" font-size="8.3" fill="#334155">redirection de port</text>

            <line x1="154" y1="43" x2="176" y2="43" stroke="#0b7c7a" stroke-width="2" marker-end="url(#wfArrow)" />

            <rect x="180" y="10" width="146" height="66" rx="12" fill="#f1f5f9" stroke="#64748b" stroke-width="1.3" />
            <text x="253" y="32" text-anchor="middle" font-size="9.5" font-weight="850" fill="#0f172a">2. File d'attente</text>
            <text x="253" y="48" text-anchor="middle" font-size="8.3" fill="#334155">Vérification de disponibilité</text>
            <text x="253" y="60" text-anchor="middle" font-size="8.3" fill="#334155">et traçabilité de la demande</text>

            <line x1="328" y1="43" x2="350" y2="43" stroke="#0b7c7a" stroke-width="2" marker-end="url(#wfArrow)" />

            <rect x="354" y="10" width="146" height="66" rx="12" fill="#0ea5a3" />
            <text x="427" y="32" text-anchor="middle" font-size="9.5" font-weight="850" fill="#ffffff">3. Décision Admin</text>
            <text x="427" y="48" text-anchor="middle" font-size="8.3" fill="#ecfeff">Un administrateur</text>
            <text x="427" y="60" text-anchor="middle" font-size="8.3" fill="#ecfeff">valide ou refuse</text>

            <line x1="502" y1="43" x2="524" y2="43" stroke="#0b7c7a" stroke-width="2" marker-end="url(#arrowTeal)" />

            <rect x="528" y="10" width="146" height="66" rx="12" fill="#e6f4f7" stroke="#0ea5a3" stroke-width="1.3" />
            <text x="601" y="32" text-anchor="middle" font-size="9.5" font-weight="850" fill="#0f172a">4. Mise en service</text>
            <text x="601" y="48" text-anchor="middle" font-size="8.3" fill="#334155">Redirection appliquée</text>
            <text x="601" y="60" text-anchor="middle" font-size="8.3" fill="#334155">si demande approuvée</text>
          </svg>
        </div>

        ${portServiceScreenshotHtml}
      </div>
    </div>
  </section>

  <!-- PAGE 7 : VALIDATION, BILAN & COMPETENCES -->
  <section class="page-sheet">
    ${pageChrome(7, "Tests, Validation & Bilan BTS SIO")}
    <div class="page-inner">
      <div class="section-pill-wrap">
        <div class="section-pill">Tests, Validation &amp; Bilan</div>
      </div>

      <div class="marl-card-white">
        <h2><span class="num-badge">18</span> Vérifications et tests fonctionnels</h2>
        <table>
          <thead>
            <tr>
              <th>Point contrôlé</th>
              <th>Scénario vérifié</th>
              <th>Résultat attendu</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Droits &amp; Pools Proxmox</strong></td>
              <td>Connexion avec un compte utilisateur standard sur l'interface Web</td>
              <td>Création/gestion libre de VMs dans son pool uniquement ; autres pools inaccessibles</td>
            </tr>
            <tr>
              <td><strong>Templates (Debian 13)</strong></td>
              <td>Déploiement d'une nouvelle VM par clonage de template</td>
              <td>VM fonctionnelle rapidement et raccordée au VLAN de l'utilisateur</td>
            </tr>
            <tr>
              <td><strong>Cloisonnement VLAN &amp; OPNsense</strong></td>
              <td>Tests de connectivité vers le WAN, les services communs et un autre VLAN user</td>
              <td>Accès autorisés opérationnels ; isolation stricte entre utilisateurs</td>
            </tr>
            <tr>
              <td><strong>Accès distant WireGuard</strong></td>
              <td>Connexion VPN depuis l'extérieur puis ouverture de l'interface Proxmox VE</td>
              <td>Accès sécurisé et fluide au laboratoire à distance</td>
            </tr>
            <tr>
              <td><strong>VM APT &amp; Réservation de ports</strong></td>
              <td>Installation de paquets via <code>apt</code> et soumission d'une demande de port</td>
              <td>Cache APT actif ; redirection appliquée uniquement après validation admin</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="grid-2">
        <div class="marl-card">
          <h2><span class="num-badge">19</span> Apports pour l'entreprise</h2>
          <ul>
            <li>Plateforme de test interne fiable, reproductible et sécurisée pour ~20 collaborateurs.</li>
            <li>Gain de temps considérable grâce aux templates Debian 13 et à la VM APT.</li>
            <li>Gouvernance claire des flux et des redirections de ports via OPNsense et la validation admin.</li>
          </ul>
        </div>

        <div class="marl-card">
          <h2><span class="num-badge">20</span> Compétences BTS SIO SISR mobilisées</h2>
          <ul>
            <li>Administration d'hyperviseur (Proxmox VE, pools, templates, droits RBAC).</li>
            <li>Architecture réseau segmentée (VLANs, routage inter-VLAN, pare-feu OPNsense).</li>
            <li>Mise en place d'accès distants sécurisés (VPN WireGuard) et services mutualisés.</li>
          </ul>
        </div>
      </div>

      <div class="marl-card-white" style="margin-top: auto;">
        <h2><span class="num-badge">✓</span> Conclusion</h2>
        <p>
          La mise en place de ce laboratoire sous Proxmox VE répond pleinement aux besoins de <strong>MARL Digital Services</strong> :
          les utilisateurs bénéficient d'une grande souplesse pour créer et tester leurs machines virtuelles en local ou à distance via
          WireGuard, tout en évoluant dans une architecture strictement cloisonnée, sécurisée par OPNsense et facilitée par des services communs dédiés.
        </p>
      </div>
    </div>
  </section>

</body>
</html>
`;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "marl-lab-doc-"));
const tmpHtml = path.join(tmpDir, "dossier-lab.html");
const outputPdf = path.join(ROOT, "assets", "Dossier_Technique_Lab_Proxmox_MARL.pdf");

fs.writeFileSync(tmpHtml, html, "utf8");

const candidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
];
const browser = candidates.find((p) => fs.existsSync(p));
if (!browser) {
  throw new Error("Aucun navigateur Chrome ou Edge trouvé pour générer le PDF.");
}

execFileSync(
  browser,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    `--user-data-dir=${path.join(tmpDir, "profile")}`,
    `--print-to-pdf=${outputPdf}`,
    `file:///${tmpHtml.replace(/\\/g, "/")}`
  ],
  { stdio: "inherit" }
);

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`PDF généré avec succès : ${outputPdf}`);
