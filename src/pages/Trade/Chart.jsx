import React, { useEffect, useRef, useState } from 'react';
import { createChart, CrosshairMode, LineStyle } from 'lightweight-charts';
import { tradingApi } from '../../api/trading';
import { useTrading } from './TradingProvider';
import styles from './Trade.module.scss';

const STEP = { '5s': 5, '15s': 15, '30s': 30, '1m': 60, '5m': 300, '15m': 900, '1h': 3600 };
const GREEN = '#83F6B1';
const RED = '#FF8080';

// Lightweight Charts shows UTC; shift timestamps so the axis shows the viewer's local time.
const tzShift = -new Date().getTimezoneOffset() * 60;

function makeSeries(chart, type, decimals) {
	const priceFormat = { type: 'price', precision: decimals, minMove: 1 / 10 ** decimals };
	if (type === 'candles') {
		return chart.addCandlestickSeries({
			upColor: GREEN,
			downColor: RED,
			borderUpColor: GREEN,
			borderDownColor: RED,
			wickUpColor: GREEN,
			wickDownColor: RED,
			priceFormat,
		});
	}
	if (type === 'bars') {
		return chart.addBarSeries({ upColor: GREEN, downColor: RED, thinBars: false, priceFormat });
	}
	return chart.addAreaSeries({
		lineColor: '#E3EBFF',
		lineWidth: 2,
		topColor: 'rgba(145, 172, 212, 0.38)',
		bottomColor: 'rgba(145, 172, 212, 0.02)',
		priceLineColor: '#E3EBFF',
		crosshairMarkerBackgroundColor: GREEN,
		priceFormat,
	});
}

const toPoint = (c, type) =>
	type === 'area'
		? { time: c.t + tzShift, value: c.c }
		: { time: c.t + tzShift, open: c.o, high: c.h, low: c.l, close: c.c };

export default function Chart({ symbol, tf, type, decimals, onHover }) {
	const box = useRef(null);
	const chartRef = useRef(null);
	const seriesRef = useRef(null);
	const lastRef = useRef(null);
	const linesRef = useRef([]);
	const [ready, setReady] = useState(0);
	const { store, openTrades } = useTrading();

	// Create the chart once.
	useEffect(() => {
		const chart = createChart(box.current, {
			autoSize: true,
			layout: {
				background: { color: 'transparent' },
				textColor: '#91ACD4',
				fontFamily: 'Gilroy, GilroyRegular, Arial, sans-serif',
				fontSize: 12,
			},
			grid: {
				vertLines: { color: 'rgba(145, 172, 212, 0.07)' },
				horzLines: { color: 'rgba(145, 172, 212, 0.07)' },
			},
			crosshair: {
				mode: CrosshairMode.Normal,
				vertLine: { color: 'rgba(145, 172, 212, 0.4)', labelBackgroundColor: '#3C4561' },
				horzLine: { color: 'rgba(145, 172, 212, 0.4)', labelBackgroundColor: '#3C4561' },
			},
			rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.15, bottom: 0.12 } },
			timeScale: { borderVisible: false, timeVisible: true, secondsVisible: true, rightOffset: 12, barSpacing: 8 },
			watermark: { visible: true, text: 'quberan', color: 'rgba(145, 172, 212, 0.06)', fontSize: 96, fontFamily: 'MontserratBold, sans-serif' },
			localization: { locale: 'en-US' },
		});
		chartRef.current = chart;
		chart.subscribeCrosshairMove((param) => {
			const s = seriesRef.current;
			const d = s && param.seriesData?.get(s);
			onHover?.(d ? { ...d, time: param.time - tzShift } : null);
		});
		return () => chart.remove();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// (Re)load data when the asset, timeframe or chart type changes.
	useEffect(() => {
		const chart = chartRef.current;
		if (!chart || !symbol) return;
		let cancelled = false;
		if (seriesRef.current) chart.removeSeries(seriesRef.current);
		linesRef.current = [];
		const series = makeSeries(chart, type, decimals);
		seriesRef.current = series;
		chart.applyOptions({ timeScale: { secondsVisible: STEP[tf] < 60 } });
		lastRef.current = null;
		tradingApi
			.candles(symbol, tf, 600)
			.then(({ candles }) => {
				if (cancelled) return;
				series.setData(candles.map((c) => toPoint(c, type)));
				lastRef.current = candles[candles.length - 1] ? { ...candles[candles.length - 1] } : null;
				chart.timeScale().scrollToRealTime();
				setReady((n) => n + 1);
			})
			.catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [symbol, tf, type, decimals]);

	// Live updates: extend the last candle or start a new one.
	useEffect(() => {
		const step = STEP[tf];
		return store.onTick((s, { p, t }) => {
			if (s !== symbol || !seriesRef.current || !lastRef.current) return;
			const sec = Math.floor(t / 1000);
			const bucket = Math.floor(sec / step) * step;
			let c = lastRef.current;
			if (bucket < c.t) return;
			if (bucket === c.t) {
				c.h = Math.max(c.h, p);
				c.l = Math.min(c.l, p);
				c.c = p;
			} else {
				c = { t: bucket, o: c.c, h: Math.max(c.c, p), l: Math.min(c.c, p), c: p };
				lastRef.current = c;
			}
			seriesRef.current.update(toPoint(c, type));
		});
	}, [store, symbol, tf, type]);

	// Open trades on this asset: a price line at the entry and an arrow where it opened.
	useEffect(() => {
		const series = seriesRef.current;
		if (!series) return;
		linesRef.current.forEach((l) => series.removePriceLine(l));
		const mine = openTrades.filter((t) => t.asset === symbol);
		linesRef.current = mine.map((t) =>
			series.createPriceLine({
				price: t.openPrice,
				color: t.direction === 'up' ? GREEN : RED,
				lineWidth: 1,
				lineStyle: LineStyle.Dashed,
				axisLabelVisible: true,
				title: `$${t.amount}`,
			}),
		);
		const step = STEP[tf];
		series.setMarkers(
			mine
				.map((t) => ({
					time: Math.floor(new Date(t.openedAt).getTime() / 1000 / step) * step + tzShift,
					position: t.direction === 'up' ? 'belowBar' : 'aboveBar',
					color: t.direction === 'up' ? GREEN : RED,
					shape: t.direction === 'up' ? 'arrowUp' : 'arrowDown',
					text: `$${t.amount}`,
				}))
				.sort((a, b) => a.time - b.time),
		);
	}, [openTrades, symbol, tf, ready]);

	return <div ref={box} className={styles.ChartBox} />;
}
