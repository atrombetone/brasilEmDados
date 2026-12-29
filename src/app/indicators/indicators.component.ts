import { Component, computed, effect, ElementRef, signal, viewChild } from '@angular/core';
import * as echarts from 'echarts';
import { GOVERNMENTS } from '../data/governments';
import { INDICATORS } from '../data/indicators';
import { SOURCES } from '../data/sources';
import { DataStatus, Indicator, IndicatorObservation } from '../models/study.models';
import { BasicPricesComponent } from './basic-prices.component';
import { AvailableObservation, buildGovernmentComparisons, comparisonChangeValue, GovernmentComparison, isTransitionYear } from './government-comparison';

type ViewMode = 'history' | 'comparison' | 'combined';

@Component({
  selector: 'app-indicators',
  imports: [BasicPricesComponent],
  templateUrl: './indicators.component.html',
  styleUrl: './indicators.component.css'
})
export class IndicatorsComponent {
  private readonly historyChartElement = viewChild<ElementRef<HTMLDivElement>>('historyChart');
  private readonly comparisonChartElement = viewChild<ElementRef<HTMLDivElement>>('comparisonChart');
  private readonly changeChartElement = viewChild<ElementRef<HTMLDivElement>>('changeChart');
  private readonly pageTitle = viewChild<ElementRef<HTMLElement>>('pageTitle');
  private readonly sourceById = new Map(SOURCES.map(source => [source.id, source]));
  private readonly numberFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

  readonly categories = ['Economia', 'Inflação', 'Mercado de trabalho', 'Contas públicas', 'Investimentos'];
  readonly statuses: DataStatus[] = ['verified', 'preliminary', 'illustrative', 'pending'];
  readonly search = signal('');
  readonly category = signal('all');
  readonly status = signal('all');
  readonly selected = signal<Indicator | null>(null);
  readonly view = signal<ViewMode>('history');
  readonly filtered = computed(() => {
    const term = this.search().trim().toLocaleLowerCase('pt-BR');
    return INDICATORS.filter(indicator =>
      (!term || `${indicator.name} ${indicator.description}`.toLocaleLowerCase('pt-BR').includes(term)) &&
      (this.category() === 'all' || indicator.category === this.category()) &&
      (this.status() === 'all' || indicator.status === this.status())
    );
  });
  readonly rows = computed(() => (this.selected()?.observations ?? [])
    .slice().sort((a, b) => a.year - b.year));
  readonly observations = computed(() => this.rows()
    .filter((observation): observation is AvailableObservation =>
      observation.status !== 'pending' && observation.value !== null && Number.isFinite(observation.value)));
  readonly hasIllustrative = computed(() => this.rows().some(observation => observation.status === 'illustrative'));
  readonly hasPreliminary = computed(() => this.rows().some(observation => observation.status === 'preliminary'));
  readonly hasSeriesBreaks = computed(() => this.observations().some(observation => observation.seriesBreakBefore));
  readonly transitionYearsInRange = computed(() => {
    const observations = this.observations();
    if (!observations.length) return [];
    const firstYear = observations[0].year;
    const lastYear = observations[observations.length - 1].year;
    return [...new Set(GOVERNMENTS.flatMap(government =>
      Array.from({ length: government.endYear - government.startYear + 1 }, (_, index) => government.startYear + index)
        .filter(year => this.isTransition(year))
    ))].filter(year => year >= firstYear && year <= lastYear).sort((a, b) => a - b);
  });
  readonly comparisonAvailable = computed(() => {
    const indicator = this.selected();
    if (!indicator || !['verified', 'preliminary'].includes(indicator.status) ||
        (indicator.comparison.segments?.length && !this.hasValidComparisonSegments(indicator)) ||
        (!indicator.comparison.homogeneous && !indicator.comparison.segments?.length) ||
        indicator.comparison.method === 'unavailable' ||
        !indicator.observations.some(observation => observation.status === 'verified')) return false;
    const years = new Set<number>();
    return indicator.observations.every(observation => {
      if (!Number.isInteger(observation.year) || years.has(observation.year)) return false;
      years.add(observation.year);
      if (observation.status === 'illustrative') return false;
      if (observation.status === 'pending') return observation.value === null;
      if ((observation.status !== 'verified' && observation.status !== 'preliminary') ||
          observation.value === null || !Number.isFinite(observation.value) ||
          !observation.sourceIds.length ||
          !observation.sourceIds.every(id => indicator.referenceSourceIds.includes(id) && this.sourceById.has(id)) ||
          !this.hasTrustedProvenance(observation)) return false;
      return true;
    });
  });
  readonly comparisons = computed<GovernmentComparison[]>(() => {
    const indicator = this.selected();
    if (!indicator || !this.comparisonAvailable()) return [];
    return buildGovernmentComparisons(GOVERNMENTS, this.observations(), new Date().getFullYear(),
      indicator.comparison.method, indicator.comparison.segments);
  });

  constructor() {
    effect(onCleanup => {
      const indicator = this.selected();
      const view = this.view();
      const observations = this.observations();
      if (!indicator) return;
      const historyElement = view === 'comparison' ? undefined : this.historyChartElement()?.nativeElement;
      const comparisonElement = view === 'history' || !this.comparisonAvailable()
        ? undefined : this.comparisonChartElement()?.nativeElement;
      const changeElement = view === 'history' || !this.comparisonAvailable()
        ? undefined : this.changeChartElement()?.nativeElement;
      const comparisons = this.comparisons();
      const charts: echarts.ECharts[] = [];
      const observers: ResizeObserver[] = [];
      const statusColors: Record<DataStatus, string> = {
        verified: '#22b8cf',
        preliminary: '#e9b65b',
        illustrative: '#a78bfa',
        pending: '#8296ad'
      };

      if (historyElement && observations.length) {
        const byYear = new Map(observations.map(observation => [observation.year, observation]));
        const firstYear = observations[0].year;
        const lastYear = observations[observations.length - 1].year;
        const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index);
        const transitionBands = this.transitionYearsInRange().map(year => [
          { name: `Transição ${year}`, xAxis: String(year) },
          { xAxis: String(year) }
        ]);
        const chart = echarts.init(historyElement);
        charts.push(chart);
        const representedStatuses = this.statuses.filter(status =>
          observations.some(observation => observation.status === status));
        const segmentStarts = [firstYear, ...observations
          .filter(observation => observation.seriesBreakBefore && observation.year > firstYear)
          .map(observation => observation.year)];
        const segments = segmentStarts.flatMap((start, segmentIndex) => {
          const end = segmentStarts[segmentIndex + 1] ?? lastYear + 1;
          return representedStatuses
            .filter(status => observations.some(observation =>
              observation.status === status && observation.year >= start && observation.year < end))
            .map(status => ({ start, end, status }));
        });
        const historyMarkers = [
          ...observations.filter(observation => observation.seriesBreakBefore && observation.status === 'verified')
            .map(observation => ({ xAxis: String(observation.year), lineStyle: { color: '#c4b5fd', type: 'dashed' } })),
          ...this.transitionYearsInRange()
            .map(year => ({ xAxis: String(year), lineStyle: { color: '#e9b65b', type: 'solid' } }))
        ];
        chart.setOption({
          aria: { enabled: true, description: `Histórico anual de ${indicator.name}, em ${indicator.unit}. Status de validação na legenda; observações, descontinuidades e proveniência na tabela. Anos de transição são destacados quando estão no intervalo.` },
          tooltip: { trigger: 'axis', valueFormatter: (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? `${this.format(value)} ${indicator.unit}` : 'Indisponível' },
          legend: { data: representedStatuses.map(status => `${indicator.name} · ${this.label(status)}`), textStyle: { color: '#dce7f2' }, top: 0 },
          grid: { left: 60, right: 24, top: 50, bottom: 55, containLabel: true },
          xAxis: { type: 'category', name: 'Ano', nameLocation: 'middle', nameGap: 32, data: years.map(String), axisLabel: { color: '#b4c3d3' }, axisLine: { lineStyle: { color: '#8296ad' } } },
          yAxis: { type: 'value', name: indicator.unit, nameTextStyle: { color: '#dce7f2' }, axisLabel: { color: '#b4c3d3' }, splitLine: { lineStyle: { color: '#23344a' } } },
          series: segments.map(({ start, end, status }, index) => ({
            name: `${indicator.name} · ${this.label(status)}`,
            type: 'line',
            connectNulls: false,
            symbol: status === 'preliminary' ? 'triangle' : 'circle',
            symbolSize: 9,
            lineStyle: { color: statusColors[status], width: 3 },
            itemStyle: { color: statusColors[status] },
            data: years.map(year => {
              const observation = byYear.get(year);
              return year >= start && year < end && observation?.status === status ? observation.value : null;
            }),
            markArea: index === 0 && transitionBands.length ? {
              silent: true,
              itemStyle: { color: 'rgba(233, 182, 91, 0.16)' },
              label: { color: '#ffe1a3' },
              data: transitionBands
            } : undefined,
            markLine: index === 0 && historyMarkers.length ? {
              silent: true, symbol: 'none', label: { show: false }, data: historyMarkers
            } : undefined
          }))
        });
        const observer = new ResizeObserver(() => chart.resize());
        observer.observe(historyElement);
        observers.push(observer);
      }

      if (comparisonElement && this.comparisonAvailable()) {
        const segmented = !!indicator.comparison.segments?.length;
        const entries: Array<{ label: string; row?: GovernmentComparison; divider?: 'methodology' | 'transition' }> = [];
        comparisons.forEach((row, index) => {
          const previous = comparisons[index - 1];
          if (segmented && previous && previous.segmentLabel !== row.segmentLabel) {
            entries.push({ label: `Quebra ${row.startYear}`, divider: 'methodology' });
          }
          if (segmented && previous && previous.government.id !== row.government.id &&
              previous.government.endYear === row.government.startYear &&
              this.isTransition(row.government.startYear)) {
            entries.push({ label: `Transição ${row.government.startYear}`, divider: 'transition' });
          }
          entries.push({
            label: segmented ? `${row.government.name} (${row.startYear === row.endYear ? row.startYear : `${row.startYear}–${row.endYear}`})` : row.government.name,
            row
          });
        });
        const markers = entries.filter(entry => entry.divider).map(entry => ({
          xAxis: entry.label,
          lineStyle: { color: entry.divider === 'methodology' ? '#c4b5fd' : '#e9b65b', type: entry.divider === 'methodology' ? 'dashed' : 'solid' }
        }));
        const renderComparisonChart = (element: HTMLDivElement, change: boolean): void => {
          const chart = echarts.init(element);
          charts.push(chart);
          const seriesName = change ? 'Variação entre observações' :
            indicator.comparison.method === 'mean' ? 'Média aritmética' : 'Valor final disponível';
          const seriesNames = segmented ? indicator.comparison.segments?.map(segment => segment.label) ?? [] : [seriesName];
          const unit = change && indicator.comparison.changeMetric === 'percentage-points' ? 'p.p.' :
            change && indicator.comparison.changeMetric === 'percent' ? '%' : indicator.unit;
          chart.setOption({
            aria: { enabled: true, description: `${seriesName} de ${indicator.name} por governo. Períodos, interrupções e cobertura são detalhados na tabela e legenda.` },
            tooltip: { trigger: 'axis', valueFormatter: (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? `${this.format(value)} ${unit}` : 'Indisponível' },
            legend: { data: seriesNames, textStyle: { color: '#dce7f2' }, top: 0, type: 'scroll', selectedMode: !segmented },
            grid: { left: 60, right: 24, top: 50, bottom: segmented ? 110 : 70, containLabel: true },
            xAxis: { type: 'category', name: 'Governo', nameLocation: 'middle', nameGap: segmented ? 85 : 45, data: entries.map(entry => entry.label), axisLabel: { color: '#b4c3d3', interval: 0, rotate: segmented ? 35 : 20 }, axisLine: { lineStyle: { color: '#8296ad' } } },
            yAxis: { type: 'value', name: unit, nameTextStyle: { color: '#dce7f2' }, axisLabel: { color: '#b4c3d3' }, splitLine: { lineStyle: { color: '#23344a' } } },
            series: seriesNames.map((name, index) => ({
              name, type: 'bar', barGap: '-100%', barWidth: '45%',
              data: entries.map(entry => {
                const row = entry.row;
                if (!row || (segmented && row.segmentLabel !== name)) return null;
                const value = change ? comparisonChangeValue(row, indicator.comparison.changeMetric)
                  : indicator.comparison.method === 'mean' ? row.mean : row.last?.value ?? null;
                return { value, itemStyle: { color: segmented ? (index === 0 ? '#c4b5fd' : '#22b8cf') : (row.incomplete ? '#e9b65b' : '#22b8cf') } };
              }),
              markLine: index === 0 && markers.length ? {
                silent: true, symbol: 'none', label: { show: false }, data: markers
              } : undefined
            }))
          });
          const observer = new ResizeObserver(() => chart.resize());
          observer.observe(element);
          observers.push(observer);
        };
        renderComparisonChart(comparisonElement, false);
        if (segmented && changeElement) renderComparisonChart(changeElement, true);
      }

      onCleanup(() => {
        observers.forEach(observer => observer.disconnect());
        charts.forEach(chart => chart.dispose());
      });
    });
  }

  select(indicator: Indicator): void {
    this.selected.set(indicator);
    this.view.set('history');
    this.focusTitle();
  }

  back(): void {
    this.selected.set(null);
    this.focusTitle();
  }

  setSearch(event: Event): void { this.search.set((event.target as HTMLInputElement).value); }
  setCategory(event: Event): void { this.category.set((event.target as HTMLSelectElement).value); }
  setStatus(event: Event): void { this.status.set((event.target as HTMLSelectElement).value); }
  setView(mode: ViewMode): void { this.view.set(mode); }
  format(value: number): string { return this.numberFormat.format(value); }
  observationValue(observation: IndicatorObservation): string {
    return observation.status !== 'pending' && observation.value !== null && Number.isFinite(observation.value)
      ? this.format(observation.value) : 'Indisponível';
  }
  label(status: DataStatus): string {
    return { verified: 'Verificado', preliminary: 'Preliminar', illustrative: 'Demonstrativo', pending: 'Pendente' }[status];
  }
  references(indicator: Indicator) {
    return indicator.referenceSourceIds.flatMap(id => {
      const source = this.sourceById.get(id);
      return source ? [source] : [];
    });
  }
  observationSources(observation: IndicatorObservation): string {
    if (observation.status === 'illustrative') return 'Sintética, sem fonte de observação.';
    const names = observation.sourceIds.map(id => this.sourceById.get(id)?.name).filter(Boolean).join(', ');
    return observation.provenance?.description || names || 'Proveniência não registrada.';
  }
  isTransition(year: number): boolean {
    return isTransitionYear(year, GOVERNMENTS);
  }
  comparisonChange(row: GovernmentComparison): string {
    const metric = this.selected()?.comparison.changeMetric;
    if (!metric || metric === 'none') return 'Não aplicável';
    if (!row.first || !row.last) return 'Indisponível';
    if (this.selected()?.comparison.segments?.length && row.first.year === row.last.year) {
      return 'Indisponível: apenas uma observação';
    }
    const difference = row.last.value - row.first.value;
    if (metric === 'percentage-points') return `${this.format(difference)} p.p.`;
    if (metric === 'percent') {
      return row.first.value > 0
        ? `${this.format(difference / row.first.value * 100)}%`
        : 'Não calculável: valor inicial não positivo';
    }
    return `${this.format(difference)} ${this.selected()?.unit ?? ''}`.trim();
  }
  private hasValidComparisonSegments(indicator: Indicator): boolean {
    const segments = indicator.comparison.segments;
    const verified = indicator.observations.filter(observation => observation.status === 'verified')
      .slice().sort((a, b) => a.year - b.year);
    if (!segments?.length || !verified.length || segments[0].startYear > verified[0].year) return false;
    if (segments.some((segment, index) => !Number.isInteger(segment.startYear) || !segment.label.trim() ||
      (index > 0 && segment.startYear <= segments[index - 1].startYear))) return false;
    if (new Set(segments.map(segment => segment.label)).size !== segments.length) return false;
    const breaks = verified.filter(observation => observation.seriesBreakBefore && observation.year > verified[0].year)
      .map(observation => observation.year);
    return breaks.length === segments.length - 1 &&
      breaks.every((year, index) => year === segments[index + 1].startYear);
  }
  private hasTrustedProvenance(observation: IndicatorObservation): boolean {
    const provenance = observation.provenance;
    if (!provenance?.description.trim() || !provenance.accessedAt.trim()) return false;
    try {
      const url = new URL(provenance.url);
      if (url.protocol !== 'https:' || url.username || url.password) return false;
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      const hasSpecificResource = url.pathname !== '/' || !!url.search || !!url.hash;
      return hasSpecificResource && observation.sourceIds.some(id => {
        const source = this.sourceById.get(id);
        if (!source) return false;
        const sourceHost = new URL(source.url).hostname.toLowerCase().replace(/^www\./, '');
        return host === sourceHost || host.endsWith(`.${sourceHost}`);
      });
    } catch {
      return false;
    }
  }
  private focusTitle(): void {
    setTimeout(() => this.pageTitle()?.nativeElement.focus());
  }
}
