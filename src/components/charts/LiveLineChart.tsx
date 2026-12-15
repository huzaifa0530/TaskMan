import React, { useId } from 'react';

interface LiveLineChartProps {
  data: number[];
  secondaryData?: number[];
  height?: number;
  color?: string;
  secondaryColor?: string;
  label?: string;
  secondaryLabel?: string;
  currentValue?: string;
  secondaryCurrentValue?: string;
  unit?: string;
  minVal?: number;
  maxVal?: number;
  autoScale?: boolean;
  timeWindowSeconds?: number;
  showGrid?: boolean;
}

export const LiveLineChart: React.FC<LiveLineChartProps> = ({
  data,
  secondaryData,
  height = 140,
  color = '#00E5FF',
  secondaryColor = '#10B981',
  label,
  secondaryLabel,
  currentValue,
  secondaryCurrentValue,
  unit = '%',
  minVal = 0,
  maxVal = 100,
  autoScale = false,
  timeWindowSeconds = 60,
  showGrid = true,
}) => {
  const gradientId = useId();
  const secondaryGradientId = useId();

  // ---- DEFENSIVE: never assume arrays exist -------------------------
  const primaryArr: number[] = Array.isArray(data)
    ? data.filter((v) => Number.isFinite(v))
    : [];
  const secondaryArr: number[] = Array.isArray(secondaryData)
    ? secondaryData.filter((v) => Number.isFinite(v))
    : [];

  let effectiveMin = minVal;
  let effectiveMax = maxVal;

  if (autoScale && (primaryArr.length > 0 || secondaryArr.length > 0)) {
    const allVals = [...primaryArr, ...secondaryArr];
    const computedMax = Math.max(...allVals, 10);
    effectiveMax = Math.ceil(computedMax * 1.15);
    effectiveMin = Math.min(...allVals, 0);
  }

  const range = effectiveMax - effectiveMin || 1;
  const width = 500;
  const svgHeight = height;

  const getPoints = (values: number[]): string => {
    if (!values || values.length === 0) return '';
    const step = width / Math.max(1, values.length - 1);
    return values
      .map((val, idx) => {
        const x = idx * step;
        const normalized = (val - effectiveMin) / range;
        const clamped = Math.max(0, Math.min(1, normalized));
        const y = svgHeight - clamped * (svgHeight - 14) - 7;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const primaryPoints = getPoints(primaryArr);
  const secondaryPoints = getPoints(secondaryArr);

  const getAreaPath = (pointsStr: string) => {
    if (!pointsStr) return '';
    const points = pointsStr.split(' ');
    const firstX = points[0].split(',')[0];
    const lastX = points[points.length - 1].split(',')[0];
    return `M ${pointsStr.replace(/ /g, ' L ')} L ${lastX},${svgHeight} L ${firstX},${svgHeight} Z`;
  };

  const primaryArea = getAreaPath(primaryPoints);
  const secondaryArea = secondaryPoints ? getAreaPath(secondaryPoints) : '';

  return (
    <div className="relative w-full flex flex-col select-none">
      {(label || currentValue) && (
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 " style={{ backgroundColor: color }} />
              <span className="text-xs font-semibold text-slate-300 font-hud uppercase tracking-wider">
                {label}
              </span>
            </div>
            {secondaryLabel && (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 " style={{ backgroundColor: secondaryColor }} />
                <span className="text-xs font-semibold text-slate-400 font-hud uppercase tracking-wider">
                  {secondaryLabel}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 font-telemetry">
            {currentValue && (
              <span className="text-base font-bold text-white tracking-tight" style={{ color }}>
                {currentValue}
              </span>
            )}
            {secondaryCurrentValue && (
              <span className="text-sm font-semibold tracking-tight" style={{ color: secondaryColor }}>
                / {secondaryCurrentValue}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="relative w-full overflow-hidden  bg-[#070B12]/80 border border-slate-800/80">
        <svg
          viewBox={`0 0 ${width} ${svgHeight}`}
          className="w-full block"
          style={{ height: `${height}px` }}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.32" />
              <stop offset="90%" stopColor={color} stopOpacity="0.02" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>

            {secondaryArr.length > 0 && (
              <linearGradient id={secondaryGradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.25" />
                <stop offset="90%" stopColor={secondaryColor} stopOpacity="0.02" />
                <stop offset="100%" stopColor={secondaryColor} stopOpacity="0" />
              </linearGradient>
            )}
          </defs>

          {showGrid && (
            <g className="stroke-slate-800/60" strokeDasharray="3 3" strokeWidth="1">
              <line x1="0" y1={svgHeight * 0.25} x2={width} y2={svgHeight * 0.25} />
              <line x1="0" y1={svgHeight * 0.5} x2={width} y2={svgHeight * 0.5} />
              <line x1="0" y1={svgHeight * 0.75} x2={width} y2={svgHeight * 0.75} />
              <line x1={width * 0.25} y1="0" x2={width * 0.25} y2={svgHeight} />
              <line x1={width * 0.5} y1="0" x2={width * 0.5} y2={svgHeight} />
              <line x1={width * 0.75} y1="0" x2={width * 0.75} y2={svgHeight} />
            </g>
          )}

          {secondaryArea && (
            <path d={secondaryArea} fill={`url(#${secondaryGradientId})`} />
          )}
          {secondaryPoints && (
            <polyline
              fill="none"
              stroke={secondaryColor}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={secondaryPoints}
            />
          )}

          {primaryArea && (
            <path d={primaryArea} fill={`url(#${gradientId})`} />
          )}
          {primaryPoints && (
            <polyline
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={primaryPoints}
            />
          )}

          {primaryArr.length > 0 && (
            <circle
              cx={width}
              cy={
                svgHeight -
                Math.max(
                  0,
                  Math.min(1, (primaryArr[primaryArr.length - 1] - effectiveMin) / range)
                ) *
                  (svgHeight - 14) -
                7
              }
              r="3.5"
              fill={color}
              className="animate-ping"
              opacity="0.75"
            />
          )}
        </svg>

        <div className="absolute top-1 right-2 text-[10px] text-slate-500 font-telemetry select-none pointer-events-none">
          {effectiveMax} {unit}
        </div>
        <div className="absolute bottom-1 right-2 text-[10px] text-slate-500 font-telemetry select-none pointer-events-none">
          {effectiveMin} {unit}
        </div>
      </div>

      <div className="flex justify-between items-center text-[10px] font-telemetry text-slate-500 mt-1 px-1">
        <span>{timeWindowSeconds}s ago</span>
        <span>{Math.round(timeWindowSeconds / 2)}s</span>
        <span>0s (Live)</span>
      </div>
    </div>
  );
};