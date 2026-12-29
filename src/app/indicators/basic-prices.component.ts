import { Component, computed, effect, ElementRef, input, signal, viewChild } from '@angular/core';
import * as echarts from 'echarts';
import { BASIC_PRICES, MonthlyPrices, PRICE_PRODUCTS, PriceProductKey } from '../data/basic-prices';
import { SourceReference } from '../models/study.models';

@Component({
  selector: 'app-basic-prices',
  templateUrl: './basic-prices.component.html',
  styleUrls: ['./indicators.component.css', './basic-prices.component.css']
})
export class BasicPricesComponent {
  private readonly chartElement = viewChild<ElementRef<HTMLDivElement>>('chart');
  private readonly currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  readonly sources = input.required<SourceReference[]>();
  readonly products = PRICE_PRODUCTS;
  readonly selectedProduct = signal<string>('all');
  readonly data = BASIC_PRICES;
  readonly visibleProducts = computed(() => this.products.filter(product =>
    this.selectedProduct() === 'all' || product.key === this.selectedProduct()));

  constructor() {
    effect(onCleanup => {
      const element = this.chartElement()?.nativeElement;
      const rows = this.data;
      const products = this.visibleProducts();
      if (!element || !rows.length) return;
      const chart = echarts.init(element);
      chart.setOption({
        aria: { enabled: true, description: 'Estimativas mensais de preços em reais. A tabela abaixo contém todos os valores apresentados.' },
        tooltip: { trigger: 'axis', valueFormatter: (value: unknown) =>
          typeof value === 'number' ? this.format(value) : 'Indisponível' },
        legend: { type: 'scroll', top: 0, textStyle: { color: '#dce7f2' }, pageTextStyle: { color: '#dce7f2' } },
        grid: { left: 55, right: 24, top: 80, bottom: 45, containLabel: true },
        xAxis: { type: 'category', data: rows.map(row => this.formatMonth(row.month)), axisLabel: { color: '#b4c3d3' }, axisLine: { lineStyle: { color: '#8296ad' } } },
        yAxis: { type: 'value', name: 'R$', nameTextStyle: { color: '#dce7f2' }, axisLabel: { color: '#b4c3d3' }, splitLine: { lineStyle: { color: '#23344a' } } },
        series: products.map(product => ({
          name: product.label, type: 'line', showSymbol: false,
          data: rows.map(row => row.prices[product.key])
        }))
      });
      const observer = new ResizeObserver(() => chart.resize());
      observer.observe(element);
      onCleanup(() => { observer.disconnect(); chart.dispose(); });
    });
  }

  selectProduct(event: Event): void {
    this.selectedProduct.set((event.target as HTMLSelectElement).value);
  }
  format(value: number): string { return this.currency.format(value); }
  formatMonth(month: string): string { return `${month.slice(5)}/${month.slice(0, 4)}`; }
  price(row: MonthlyPrices, key: PriceProductKey): string { return this.format(row.prices[key]); }
}
