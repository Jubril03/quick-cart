import React from 'react';
import {
  TrendingDown,
  TrendingUp,
  Minus,
  Sparkles,
  Info,
  X,
  Store,
  MapPin,
  CheckCircle2,
  Calendar,
  ArrowRight,
  Plus,
  ShoppingBag
} from 'lucide-react';
import { CatalogItem, PriceTrendDirection, PriceTrendInfo } from '../types.ts';
import { formatNaira } from '../catalogData.ts';

interface PriceTrendBadgeProps {
  trend?: PriceTrendInfo;
  onClick?: () => void;
  compact?: boolean;
}

/**
 * Visual badge displaying whether an item's price is trending 'up', 'down', or 'stable'
 */
export const PriceTrendBadge: React.FC<PriceTrendBadgeProps> = ({
  trend,
  onClick,
  compact = false,
}) => {
  if (!trend) return null;

  const isDown = trend.direction === 'down';
  const isUp = trend.direction === 'up';

  let bgClass = 'bg-zinc-100 text-zinc-800 border-zinc-200 hover:bg-zinc-200';
  let Icon = Minus;

  if (isDown) {
    bgClass = 'bg-black text-white border-black hover:bg-zinc-800';
    Icon = TrendingDown;
  } else if (isUp) {
    bgClass = 'bg-zinc-100 text-zinc-900 border-zinc-300 hover:bg-zinc-200';
    Icon = TrendingUp;
  }

  const absDiff = Math.abs(trend.difference);
  const absPct = Math.abs(trend.percentageChange);

  let labelText = 'Stable';
  if (isDown) {
    labelText = compact ? `-${absPct}%` : `↓ ${formatNaira(absDiff)} (-${absPct}%)`;
  } else if (isUp) {
    labelText = compact ? `+${absPct}%` : `↑ ${formatNaira(absDiff)} (+${absPct}%)`;
  } else {
    labelText = compact ? 'Stable' : '⚖️ Stable vs last month';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold transition cursor-pointer select-none ${bgClass}`}
      title={
        isDown
          ? `Trending Down: ${formatNaira(absDiff)} cheaper than last month (${trend.percentageChange}%)`
          : isUp
          ? `Trending Up: ${formatNaira(absDiff)} higher than last month (+${trend.percentageChange}%)`
          : 'Price Stable: Unchanged compared to last month'
      }
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{labelText}</span>
    </button>
  );
};

interface PriceTrendsFilterBarProps {
  activeTrendFilter: 'all' | PriceTrendDirection;
  onSelectTrendFilter: (filter: 'all' | PriceTrendDirection) => void;
  items: CatalogItem[];
}

/**
 * Filter bar & market overview summary for price trends across the catalog
 */
export const PriceTrendsFilterBar: React.FC<PriceTrendsFilterBarProps> = ({
  activeTrendFilter,
  onSelectTrendFilter,
  items,
}) => {
  const counts = React.useMemo(() => {
    let down = 0;
    let stable = 0;
    let up = 0;
    items.forEach((item) => {
      if (item.priceTrend?.direction === 'down') down++;
      else if (item.priceTrend?.direction === 'up') up++;
      else stable++;
    });
    return { down, stable, up, total: items.length };
  }, [items]);

  return (
    <div className="bg-black text-white rounded-2xl p-4 sm:p-5 border border-zinc-800 space-y-3.5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider">
              Market Intelligence
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-xs text-zinc-400 font-medium">vs. Last Month (Ibadan Open Markets)</span>
          </div>
          <h3 className="font-extrabold text-sm sm:text-base text-white mt-1">
            Real-Time Price Trends & Market Transparency
          </h3>
          <p className="text-xs text-zinc-400 max-w-xl leading-relaxed mt-0.5">
            As a direct bridge between local sellers and buyers, QuickCart monitors live stall prices across Moniya, Bodija & Ojoo so you always shop at fair open-market rates.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400 shrink-0">
          <Calendar className="w-3.5 h-3.5 text-zinc-300" />
          <span>Updated Monthly</span>
        </div>
      </div>

      {/* Segmented Filter Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <button
          type="button"
          onClick={() => onSelectTrendFilter('all')}
          className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between border ${
            activeTrendFilter === 'all'
              ? 'bg-white text-black border-white shadow-xs'
              : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
          }`}
        >
          <span>All Items</span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTrendFilter === 'all' ? 'bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
            {counts.total}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTrendFilter('down')}
          className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between border ${
            activeTrendFilter === 'down'
              ? 'bg-white text-black border-white shadow-xs'
              : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Price Drops</span>
          </span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTrendFilter === 'down' ? 'bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
            {counts.down}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTrendFilter('stable')}
          className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between border ${
            activeTrendFilter === 'stable'
              ? 'bg-white text-black border-white shadow-xs'
              : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Minus className="w-3.5 h-3.5" />
            <span>Stable Prices</span>
          </span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTrendFilter === 'stable' ? 'bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
            {counts.stable}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTrendFilter('up')}
          className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between border ${
            activeTrendFilter === 'up'
              ? 'bg-white text-black border-white shadow-xs'
              : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Price Increases</span>
          </span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTrendFilter === 'up' ? 'bg-zinc-200 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
            {counts.up}
          </span>
        </button>
      </div>
    </div>
  );
};

interface PriceTrendModalProps {
  item: CatalogItem | null;
  onClose: () => void;
  onAddToCart: (item: CatalogItem) => void;
}

/**
 * Detailed modal showing transparent historical price breakdown & seller quote
 */
export const PriceTrendModal: React.FC<PriceTrendModalProps> = ({
  item,
  onClose,
  onAddToCart,
}) => {
  if (!item || !item.priceTrend) return null;

  const trend = item.priceTrend;
  const isDown = trend.direction === 'down';
  const isUp = trend.direction === 'up';
  const absDiff = Math.abs(trend.difference);
  const absPct = Math.abs(trend.percentageChange);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-zinc-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-black">
                {item.category}
              </span>
              <span className="text-zinc-300">•</span>
              <span className="text-xs text-zinc-500">Unit: {item.unit}</span>
            </div>
            <h3 className="font-extrabold text-lg text-zinc-900 mt-0.5">
              {item.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-black hover:bg-zinc-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Price Card */}
        <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-3 rounded-lg bg-white border border-zinc-200 space-y-0.5">
              <span className="text-[11px] font-semibold text-zinc-400 block uppercase">
                Last Month Price
              </span>
              <span className="font-mono text-base font-bold text-zinc-600 line-through">
                {formatNaira(trend.previousPrice)}
              </span>
            </div>

            <div className={`p-3 rounded-lg border space-y-0.5 ${
              isDown
                ? 'bg-black text-white border-black'
                : 'bg-zinc-100 text-zinc-900 border-zinc-300'
            }`}>
              <span className="text-[11px] font-bold block uppercase opacity-80">
                Current Price
              </span>
              <span className="font-mono text-lg font-black">
                {formatNaira(trend.currentPrice)}
              </span>
            </div>
          </div>

          {/* Trend Banner */}
          <div className={`p-3 rounded-xl border text-xs flex items-center justify-between font-semibold ${
            isDown
              ? 'bg-zinc-900 text-white border-zinc-800'
              : 'bg-zinc-100 text-zinc-900 border-zinc-300'
          }`}>
            <div className="flex items-center gap-2">
              {isDown ? (
                <TrendingDown className="w-4 h-4" />
              ) : isUp ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <Minus className="w-4 h-4" />
              )}
              <span>
                {isDown
                  ? `Price Dropped by ${formatNaira(absDiff)} (${absPct}% cheaper)`
                  : isUp
                  ? `Price Increased by ${formatNaira(absDiff)} (+${absPct}%)`
                  : 'Price Unchanged (Stable compared to last month)'}
              </span>
            </div>
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${isDown ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}>
              {trend.direction.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Market Intelligence Note */}
        {trend.marketNote && (
          <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-black">
              <Info className="w-3.5 h-3.5" />
              <span>Ibadan Market Reason & Context</span>
            </div>
            <p className="leading-relaxed text-zinc-600">
              {trend.marketNote}
            </p>
          </div>
        )}

        {/* Seller Info */}
        <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-1">
          <div className="text-[11px] font-bold text-zinc-400 uppercase">
            Direct Market Vendor
          </div>
          <div className="flex items-center justify-between">
            <span className="font-bold text-zinc-800 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-zinc-500" />
              {item.sellerName || 'Verified Market Trader'}
            </span>
            <span className="text-zinc-500 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-zinc-400" />
              {item.sellerLocation || 'Ibadan Market Hub'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-zinc-300 hover:bg-zinc-100 text-zinc-700 text-xs font-semibold transition cursor-pointer"
          >
            Close
          </button>

          {(item.stockCount ?? 0) > 0 ? (
            <button
              type="button"
              onClick={() => {
                onAddToCart(item);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Cart ({formatNaira(item.price)})</span>
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="px-4 py-2 rounded-xl bg-zinc-100 text-zinc-400 text-xs font-bold cursor-not-allowed border border-zinc-200"
            >
              Out of Stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
