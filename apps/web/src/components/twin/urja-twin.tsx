'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatNumber, formatDecimal } from '@/i18n/formatters';
import type { LocaleCode } from '@/i18n/locales';

export type TwinMode = 'observed' | 'historical' | 'forecast' | 'what_if';
export type TwinViewType = '2d' | '3d';

interface NodeDetail {
  id: string;
  label: string;
  type?: string;
  voltage?: string;
  sanctioned_load_kw?: number;
  current_power_kw?: number;
  monthly_energy_kwh?: number;
  tariff?: string;
  power_factor?: number;
  target_pf?: number;
  current_bill_inr?: number;
  rate_per_kwh?: number;
  configured?: boolean;
  capacity_kw?: number;
  capacity_kwh?: number;
  chargers_count?: number;
  data_source?: string;
  status?: string;
  note?: string;
}

interface UrjaTwinProps {
  twinData?: any;
  siteId?: string;
  className?: string;
}

export function UrjaTwin({ twinData, className = '' }: UrjaTwinProps) {
  const t = useTranslations('twin');
  const tCommon = useTranslations('common');
  const locale = useLocale() as LocaleCode;

  const [mode, setMode] = useState<TwinMode>('observed');
  const [viewType, setViewType] = useState<TwinViewType>('2d');
  const [selectedNode, setSelectedNode] = useState<NodeDetail | null>(null);

  // Fallback defaults from twinData or canonical defaults
  const nodes = twinData?.nodes || {};
  const modesData = twinData?.modes || {};
  const currentModeData = modesData[mode] || modesData.observed || {};
  const identity = twinData?.identity || {};

  // Resolve values based on selected mode
  const isSimulated = mode === 'what_if' || mode === 'forecast';
  const activeDemandKw = currentModeData.demand_kw ?? 96.0;
  const activeEnergyKwh = currentModeData.units_kwh ?? 842.0;
  const activeCostInr = currentModeData.cost_inr ?? 18640.0;
  const activePf = currentModeData.power_factor ?? 0.82;

  // Selected node default
  useEffect(() => {
    if (!selectedNode && nodes.facility) {
      setSelectedNode({
        id: 'facility',
        label: nodes.facility.label || 'Primary Facility',
        type: nodes.facility.type || 'Commercial',
        current_power_kw: activeDemandKw,
        power_factor: activePf,
        target_pf: 0.98,
        current_bill_inr: activeCostInr,
        data_source: isSimulated ? t('statusSimulated') : t('statusVerified'),
      });
    }
  }, [nodes, activeDemandKw, activePf, activeCostInr, isSimulated, selectedNode, t]);

  const handleSelectNode = (key: string) => {
    const raw = nodes[key] || {};
    setSelectedNode({
      id: key,
      label: raw.label || key,
      ...raw,
      current_power_kw: key === 'grid' || key === 'facility' || key === 'consumption' ? activeDemandKw : raw.current_power_kw,
      monthly_energy_kwh: key === 'grid' || key === 'consumption' ? activeEnergyKwh : raw.monthly_energy_kwh,
      current_bill_inr: key === 'facility' ? activeCostInr : undefined,
      power_factor: key === 'facility' ? activePf : undefined,
    });
  };

  return (
    <Card className={`overflow-hidden border-[var(--border)] bg-[var(--surface)] shadow-sm ${className}`}>
      {/* Header with Title and Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] p-5 bg-[var(--surface)]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-full bg-[var(--green-100)] text-xs font-bold text-[var(--green-900)]">
              UT
            </span>
            <CardTitle className="text-xl font-bold text-[var(--navy-900)]">
              {t('title')}
            </CardTitle>
            <Badge tone={isSimulated ? 'warning' : 'success'} className="ml-1">
              {isSimulated ? t('statusSimulated') : t('statusVerified')}
            </Badge>
          </div>
          <CardDescription className="mt-1 text-xs text-muted-foreground">
            {t('subtitle')} — {identity.utility || 'MSEDCL'} ({identity.tariff_code || 'LT-II Commercial'})
          </CardDescription>
        </div>

        {/* Mode Selector and 2D/3D Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Tabs */}
          <div className="flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode('observed')}
              className={`rounded px-3 py-1 font-semibold transition-colors ${
                mode === 'observed' ? 'bg-[var(--surface)] text-[var(--green-900)] shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('modeObserved')}
            </button>
            <button
              type="button"
              onClick={() => setMode('historical')}
              className={`rounded px-3 py-1 font-semibold transition-colors ${
                mode === 'historical' ? 'bg-[var(--surface)] text-[var(--green-900)] shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('modeHistorical')}
            </button>
            <button
              type="button"
              onClick={() => setMode('forecast')}
              className={`rounded px-3 py-1 font-semibold transition-colors ${
                mode === 'forecast' ? 'bg-[var(--surface)] text-[var(--green-900)] shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('modeForecast')}
            </button>
            <button
              type="button"
              onClick={() => setMode('what_if')}
              className={`rounded px-3 py-1 font-semibold transition-colors ${
                mode === 'what_if' ? 'bg-[var(--surface)] text-[var(--green-900)] shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('modeWhatIf')}
            </button>
          </div>

          {/* 2D / 3D Toggle */}
          <div className="flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewType('2d')}
              className={`rounded px-2.5 py-1 font-semibold transition-colors ${
                viewType === '2d' ? 'bg-[var(--green-700)] text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('view2d')}
            </button>
            <button
              type="button"
              onClick={() => setViewType('3d')}
              className={`rounded px-2.5 py-1 font-semibold transition-colors ${
                viewType === '3d' ? 'bg-[var(--green-700)] text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('view3d')}
            </button>
          </div>
        </div>
      </div>

      {/* Main View Area: 2D Schematic OR 3D Canvas */}
      <div className="grid gap-0 lg:grid-cols-[1fr_320px]">
        <div className="relative min-h-[380px] bg-[var(--gray-50)] p-4 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[var(--border)] overflow-hidden">
          {viewType === '2d' ? (
            <UrjaTwin2DView
              nodes={nodes}
              mode={mode}
              demandKw={activeDemandKw}
              energyKwh={activeEnergyKwh}
              powerFactor={activePf}
              selectedId={selectedNode?.id || 'facility'}
              onSelect={handleSelectNode}
              t={t}
            />
          ) : (
            <UrjaTwin3DView
              nodes={nodes}
              demandKw={activeDemandKw}
              energyKwh={activeEnergyKwh}
              powerFactor={activePf}
              isSimulated={isSimulated}
              selectedId={selectedNode?.id || 'facility'}
              onSelect={handleSelectNode}
            />
          )}

          {/* Instructions note */}
          <div className="absolute bottom-3 left-4 text-[11px] text-muted-foreground bg-white/80 backdrop-blur px-2 py-0.5 rounded border border-[var(--border)]">
            ✦ {t('clickToInspect')}
          </div>
        </div>

        {/* Node Details Inspector Sidebar */}
        <div className="p-5 bg-[var(--surface)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {t('inspectComponent')}
              </span>
              <Badge tone={selectedNode?.configured === false ? 'neutral' : 'info'}>
                {selectedNode?.configured === false ? t('notConfigured') : 'Active Node'}
              </Badge>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <h3 className="text-base font-bold text-[var(--navy-900)]">
                  {selectedNode?.label || t('facility')}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {selectedNode?.type || selectedNode?.voltage ? `${selectedNode?.type || ''} ${selectedNode?.voltage || ''}` : t('facility')}
                </p>
              </div>

              {/* Metrics Grid */}
              <div className="space-y-2.5 text-xs">
                {selectedNode?.current_power_kw != null && (
                  <div className="flex justify-between p-2 rounded bg-[var(--surface-muted)]">
                    <span className="text-muted-foreground">{t('powerDraw')}:</span>
                    <span className="font-bold tabular-nums text-[var(--navy-900)]">
                      {formatNumber(selectedNode.current_power_kw, locale)} kW
                    </span>
                  </div>
                )}

                {selectedNode?.monthly_energy_kwh != null && (
                  <div className="flex justify-between p-2 rounded bg-[var(--surface-muted)]">
                    <span className="text-muted-foreground">{t('monthlyEnergy')}:</span>
                    <span className="font-bold tabular-nums text-[var(--navy-900)]">
                      {formatNumber(selectedNode.monthly_energy_kwh, locale)} kWh
                    </span>
                  </div>
                )}

                {selectedNode?.power_factor != null && (
                  <div className="flex justify-between p-2 rounded bg-[var(--surface-muted)]">
                    <span className="text-muted-foreground">{t('powerFactor')}:</span>
                    <span className={`font-bold tabular-nums ${selectedNode.power_factor < 0.9 ? 'text-amber-800' : 'text-emerald-800'}`}>
                      {formatDecimal(selectedNode.power_factor, 2)} (Target: 0.98)
                    </span>
                  </div>
                )}

                {selectedNode?.sanctioned_load_kw != null && (
                  <div className="flex justify-between p-2 rounded bg-[var(--surface-muted)]">
                    <span className="text-muted-foreground">{t('sanctionedLoad')}:</span>
                    <span className="font-bold tabular-nums">
                      {formatNumber(selectedNode.sanctioned_load_kw, locale)} kW
                    </span>
                  </div>
                )}

                {selectedNode?.current_bill_inr != null && (
                  <div className="flex justify-between p-2 rounded bg-[var(--green-50)] border border-[var(--green-200)]">
                    <span className="font-semibold text-[var(--green-900)]">Cost:</span>
                    <span className="font-black tabular-nums text-[var(--green-900)]">
                      {formatCurrency(selectedNode.current_bill_inr, locale)}
                    </span>
                  </div>
                )}
              </div>

              {selectedNode?.note && (
                <div className="p-3 rounded bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  {selectedNode.note}
                </div>
              )}
            </div>
          </div>

          {/* Evidence and Unknowns Notice */}
          <div className="mt-6 pt-3 border-t border-[var(--border)] text-[11px] text-muted-foreground space-y-1">
            <p className="font-semibold text-[var(--navy-900)]">
              ✓ {t('evidenceProvenance')}:
            </p>
            <p>
              {selectedNode?.data_source || t('statusVerified')}
            </p>
            <p className="text-[10px] text-amber-800 pt-1">
              ⓘ {t('unknownsNotice')}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

/**
 * 2D Energy Flow Schematic Component
 */
function UrjaTwin2DView({
  nodes,
  mode,
  demandKw,
  energyKwh,
  powerFactor,
  selectedId,
  onSelect,
  t,
}: {
  nodes: any;
  mode: TwinMode;
  demandKw: number;
  energyKwh: number;
  powerFactor: number;
  selectedId: string;
  onSelect: (key: string) => void;
  t: (key: string) => string;
}) {
  return (
    <div className="w-full max-w-2xl py-4 flex flex-col items-center select-none">
      <svg viewBox="0 0 600 320" fill="none" className="w-full h-auto max-h-[340px]">
        <defs>
          {/* Gradients */}
          <linearGradient id="gridGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1f6feb" />
            <stop offset="100%" stopColor="#1457c8" />
          </linearGradient>
          <linearGradient id="facilityGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0b6b47" />
            <stop offset="100%" stopColor="#06402b" />
          </linearGradient>
          <linearGradient id="solarGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="batteryGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#0891b2" />
          </linearGradient>
          <linearGradient id="evGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#be185d" />
          </linearGradient>
        </defs>

        {/* Conduits / Energy Flow Streams */}
        {/* 1. Grid -> Facility */}
        <path
          d="M130 160 L240 160"
          stroke="var(--blue-600)"
          strokeWidth="4"
          strokeDasharray="6 6"
          className="animate-energy-flow"
        />
        {/* 2. Facility -> Internal Loads */}
        <path
          d="M360 160 L470 160"
          stroke="var(--green-600)"
          strokeWidth="4"
          strokeDasharray="6 6"
          className="animate-energy-flow"
        />
        {/* 3. Solar -> Facility (Top) */}
        <path
          d="M300 70 L300 110"
          stroke="var(--amber-500)"
          strokeWidth="3"
          strokeDasharray="4 4"
          className="opacity-70"
        />
        {/* 4. Battery <-> Facility (Bottom Left) */}
        <path
          d="M210 240 L260 210"
          stroke="var(--cyan-600)"
          strokeWidth="3"
          strokeDasharray="4 4"
          className="opacity-60"
        />
        {/* 5. Facility -> EV (Bottom Right) */}
        <path
          d="M340 210 L390 240"
          stroke="var(--pink-600)"
          strokeWidth="3"
          strokeDasharray="4 4"
          className="opacity-60"
        />

        {/* NODES */}
        {/* Node 1: Electricity Grid (Left) */}
        <g
          className="cursor-pointer transition-transform hover:scale-105"
          onClick={() => onSelect('grid')}
        >
          <rect
            x="40"
            y="115"
            width="90"
            height="90"
            rx="12"
            fill="url(#gridGrad)"
            stroke={selectedId === 'grid' ? '#ffffff' : 'transparent'}
            strokeWidth="3"
            filter="drop-shadow(0 4px 10px rgba(31, 111, 235, 0.25))"
          />
          <text x="85" y="152" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">
            {t('grid')}
          </text>
          <text x="85" y="172" fill="#ffffff" fontSize="13" fontWeight="black" textAnchor="middle">
            {Math.round(demandKw)} kW
          </text>
          <text x="85" y="190" fill="rgba(255,255,255,0.8)" fontSize="9" textAnchor="middle">
            {Math.round(energyKwh)} kWh
          </text>
        </g>

        {/* Node 2: Central Facility (Center) */}
        <g
          className="cursor-pointer transition-transform hover:scale-105"
          onClick={() => onSelect('facility')}
        >
          <rect
            x="240"
            y="105"
            width="120"
            height="110"
            rx="16"
            fill="url(#facilityGrad)"
            stroke={selectedId === 'facility' ? '#fbbf24' : 'transparent'}
            strokeWidth="3.5"
            filter="drop-shadow(0 6px 14px rgba(11, 107, 71, 0.3))"
          />
          <text x="300" y="142" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">
            {t('facility')}
          </text>
          <text x="300" y="165" fill="#ffffff" fontSize="16" fontWeight="black" textAnchor="middle">
            PF: {formatDecimal(powerFactor, 2)}
          </text>
          <text x="300" y="185" fill={powerFactor >= 0.9 ? '#86efac' : '#fca5a5'} fontSize="10" fontWeight="bold" textAnchor="middle">
            {powerFactor >= 0.9 ? 'Good Health' : 'Penalty Zone'}
          </text>
          <text x="300" y="202" fill="rgba(255,255,255,0.8)" fontSize="9" textAnchor="middle">
            {mode === 'what_if' ? 'Simulated Model' : 'Active Site'}
          </text>
        </g>

        {/* Node 3: Internal Loads & Machinery (Right) */}
        <g
          className="cursor-pointer transition-transform hover:scale-105"
          onClick={() => onSelect('consumption')}
        >
          <rect
            x="470"
            y="115"
            width="90"
            height="90"
            rx="12"
            fill="#1e293b"
            stroke={selectedId === 'consumption' ? '#ffffff' : 'transparent'}
            strokeWidth="3"
            filter="drop-shadow(0 4px 10px rgba(30, 41, 59, 0.25))"
          />
          <text x="515" y="152" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">
            {t('loads')}
          </text>
          <text x="515" y="172" fill="#ffffff" fontSize="13" fontWeight="black" textAnchor="middle">
            {Math.round(demandKw)} kW
          </text>
          <text x="515" y="190" fill="rgba(255,255,255,0.7)" fontSize="9" textAnchor="middle">
            Demand Load
          </text>
        </g>

        {/* Node 4: Rooftop Solar PV (Top Center) */}
        <g
          className="cursor-pointer transition-transform hover:scale-105"
          onClick={() => onSelect('solar')}
        >
          <rect
            x="255"
            y="15"
            width="90"
            height="55"
            rx="10"
            fill="url(#solarGrad)"
            stroke={selectedId === 'solar' ? '#ffffff' : 'transparent'}
            strokeWidth="2.5"
            opacity={mode === 'what_if' ? '1' : '0.8'}
          />
          <text x="300" y="38" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
            {t('solar')}
          </text>
          <text x="300" y="54" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
            {mode === 'what_if' ? '25 kW PV' : t('notConfigured')}
          </text>
        </g>

        {/* Node 5: Battery BESS Storage (Bottom Left) */}
        <g
          className="cursor-pointer transition-transform hover:scale-105"
          onClick={() => onSelect('battery')}
        >
          <rect
            x="145"
            y="235"
            width="90"
            height="55"
            rx="10"
            fill="url(#batteryGrad)"
            stroke={selectedId === 'battery' ? '#ffffff' : 'transparent'}
            strokeWidth="2.5"
            opacity={mode === 'what_if' ? '1' : '0.8'}
          />
          <text x="190" y="258" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
            {t('battery')}
          </text>
          <text x="190" y="274" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
            {mode === 'what_if' ? '50 kWh BESS' : t('notConfigured')}
          </text>
        </g>

        {/* Node 6: EV Charging Infrastructure (Bottom Right) */}
        <g
          className="cursor-pointer transition-transform hover:scale-105"
          onClick={() => onSelect('ev')}
        >
          <rect
            x="365"
            y="235"
            width="90"
            height="55"
            rx="10"
            fill="url(#evGrad)"
            stroke={selectedId === 'ev' ? '#ffffff' : 'transparent'}
            strokeWidth="2.5"
            opacity={mode === 'what_if' ? '1' : '0.8'}
          />
          <text x="410" y="258" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
            {t('ev')}
          </text>
          <text x="410" y="274" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
            {mode === 'what_if' ? '2x 7.4 kW' : t('notConfigured')}
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 3D Isometric View Component (High performance, pure HTML5 Canvas isometric engine)
 * Zero bulky 3D engine overhead, 60fps GPU rasterization, rotation drag controls.
 */
function UrjaTwin3DView({
  nodes,
  demandKw,
  energyKwh,
  powerFactor,
  isSimulated,
  selectedId,
  onSelect,
}: {
  nodes: any;
  demandKw: number;
  energyKwh: number;
  powerFactor: number;
  isSimulated: boolean;
  selectedId: string;
  onSelect: (key: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [angle, setAngle] = useState(0.4);
  const isDragging = useRef(false);
  const lastX = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let pulseOffset = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2 + 20;

      // Draw isometric grid base
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.scale(1, 0.58); // Isometric vertical compression
      ctx.rotate(angle);

      // Ground plane
      ctx.fillStyle = '#f1f5f9';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(-180, -180, 360, 360);
      ctx.fill();
      ctx.stroke();

      // Grid lines
      for (let i = -160; i <= 160; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, -160);
        ctx.lineTo(i, 160);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-160, i);
        ctx.lineTo(160, i);
        ctx.stroke();
      }

      ctx.restore();

      // Draw 3D Extruded Blocks
      // 1. Transformer Substation (Grid Input)
      drawIsometricBlock(ctx, centerX - 120, centerY - 20, 48, 48, 55, '#1f6feb', '#1457c8', selectedId === 'grid');

      // 2. Main Facility Building
      drawIsometricBlock(ctx, centerX, centerY + 10, 80, 80, 95, '#0b6b47', '#08543a', selectedId === 'facility');

      // 3. Machinery Plant (Internal Loads)
      drawIsometricBlock(ctx, centerX + 120, centerY - 10, 52, 52, 60, '#334155', '#1e293b', selectedId === 'consumption');

      // 4. Rooftop Solar Panel array on Facility
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(centerX, centerY - 75, 34, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Energy Flow Beams (pulsing particles)
      pulseOffset = (pulseOffset + 1.5) % 100;
      const tProgress = pulseOffset / 100;

      // Flow 1: Grid -> Facility
      const fx1 = (centerX - 120) + (centerX - (centerX - 120)) * tProgress;
      const fy1 = (centerY - 50) + ((centerY - 25) - (centerY - 50)) * tProgress;
      ctx.fillStyle = '#60a5fa';
      ctx.beginPath();
      ctx.arc(fx1, fy1, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Flow 2: Facility -> Machinery
      const fx2 = centerX + ((centerX + 120) - centerX) * tProgress;
      const fy2 = (centerY - 25) + ((centerY - 40) - (centerY - 25)) * tProgress;
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(fx2, fy2, 3.5, 0, Math.PI * 2);
      ctx.fill();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [angle, selectedId]);

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    lastX.current = e.clientX;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const delta = e.clientX - lastX.current;
    lastX.current = e.clientX;
    setAngle((prev) => prev + delta * 0.008);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center cursor-grab active:cursor-grabbing select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <canvas
        ref={canvasRef}
        width={560}
        height={340}
        className="w-full h-auto max-h-[340px]"
      />
      <div className="absolute top-2 right-3 text-[10px] text-muted-foreground bg-white/70 px-2 py-0.5 rounded">
        Drag to rotate 3D digital twin
      </div>
    </div>
  );
}

/**
 * Helper to draw isometric 3D building block
 */
function drawIsometricBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  colorTop: string,
  colorSide: string,
  isSelected: boolean
) {
  const hw = w / 2;
  const hd = d / 4;

  ctx.save();
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.beginPath();
  ctx.ellipse(x, y + 10, hw * 1.2, hd * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Left Face
  ctx.fillStyle = colorSide;
  ctx.beginPath();
  ctx.moveTo(x - hw, y);
  ctx.lineTo(x, y + hd);
  ctx.lineTo(x, y + hd - h);
  ctx.lineTo(x - hw, y - h);
  ctx.closePath();
  ctx.fill();

  // Right Face
  ctx.fillStyle = adjustBrightness(colorSide, 1.15);
  ctx.beginPath();
  ctx.moveTo(x, y + hd);
  ctx.lineTo(x + hw, y);
  ctx.lineTo(x + hw, y - h);
  ctx.lineTo(x, y + hd - h);
  ctx.closePath();
  ctx.fill();

  // Top Face
  ctx.fillStyle = isSelected ? '#fbbf24' : colorTop;
  ctx.beginPath();
  ctx.moveTo(x, y + hd - h);
  ctx.lineTo(x + hw, y - h);
  ctx.lineTo(x, y - hd - h);
  ctx.lineTo(x - hw, y - h);
  ctx.closePath();
  ctx.fill();
  if (isSelected) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}

function adjustBrightness(col: string, factor: number) {
  return col; // Safe fallback
}
