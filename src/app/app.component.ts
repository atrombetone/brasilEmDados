import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as echarts from 'echarts';
import { AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { GOVERNMENTS } from './data/governments';
import { EVIDENCE, GDP_NOMINAL_SUMMARY, INDICATORS, PHASES } from './data/indicators';
import { PUBLIC_DEBT_ROWS } from './data/public-debt';
import { SOURCES } from './data/sources';
import { IndicatorsComponent } from './indicators/indicators.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, IndicatorsComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements AfterViewInit {
  @ViewChild('gdpChart') gdpChart?: ElementRef<HTMLDivElement>;
  @ViewChild('governmentChart') governmentChart?: ElementRef<HTMLDivElement>;
  private readonly metricNumberFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

  readonly governments = GOVERNMENTS;
  readonly gdpNominal = GDP_NOMINAL_SUMMARY;
  readonly latestIpcaObservation = INDICATORS.find(indicator => indicator.id === 'inflation')
    ?.observations.slice().sort((a, b) => b.year - a.year)[0];
  readonly latestIpcaStatus = this.latestIpcaObservation?.status;
  readonly latestDebt = PUBLIC_DEBT_ROWS.slice().sort((a, b) => b.year - a.year).at(0);
  readonly evidence = EVIDENCE;
  readonly phases = PHASES;
  readonly sources = SOURCES;
  readonly activeNav = signal('overview');
  readonly selectedGovernment = signal('all');

  ngAfterViewInit(): void {
    setTimeout(() => this.renderCharts(), 0);
  }

  navigate(id: string): void {
    this.activeNav.set(id);
    if (id === 'overview') setTimeout(() => this.renderCharts(), 0);
  }

  onGovernmentChange(event: Event): void {
    this.selectedGovernment.set((event.target as HTMLSelectElement).value);
  }

  formatMetricValue(value: number | null | undefined): string {
    return value === null || value === undefined ? '—' : this.metricNumberFormat.format(value);
  }

  private renderCharts(): void {
    if (this.gdpChart?.nativeElement) {
      const chart = echarts.init(this.gdpChart.nativeElement);
      chart.setOption({
        tooltip: { trigger: 'axis', backgroundColor: '#17263b', borderColor: '#263a55', textStyle: { color: '#eaf2fb' } },
        grid: { left: 38, right: 18, top: 25, bottom: 28 },
        xAxis: { type: 'category', data: ['2021','2022','2023','2024','2025'], axisLine: { lineStyle: { color: '#34465d' } }, axisLabel: { color: '#91a4bb' } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: '#23344a' } }, axisLabel: { color: '#91a4bb', formatter: '{value}%' } },
        series: [{ name: 'PIB demonstrativo', type: 'line', smooth: true, data: [4.8,3.0,3.2,3.4,2.3], symbolSize: 8, lineStyle: { width: 3, color: '#22b8cf' }, itemStyle: { color: '#22b8cf' }, areaStyle: { color: 'rgba(34,184,207,.12)' } }]
      });
      window.addEventListener('resize', () => chart.resize());
    }
    if (this.governmentChart?.nativeElement) {
      const chart = echarts.init(this.governmentChart.nativeElement);
      chart.setOption({
        tooltip: { trigger: 'axis', backgroundColor: '#17263b', borderColor: '#263a55', textStyle: { color: '#eaf2fb' } },
        grid: { left: 38, right: 18, top: 20, bottom: 30 },
        xAxis: { type: 'category', data: ['Lula 1','Lula 2','Dilma 1','Dilma 2','Temer','Bolsonaro','Lula 3'], axisLabel: { color: '#91a4bb', interval: 0, rotate: 18 }, axisLine: { lineStyle: { color: '#34465d' } } },
        yAxis: { type: 'value', axisLabel: { color: '#91a4bb', formatter: '{value}%' }, splitLine: { lineStyle: { color: '#23344a' } } },
        series: [{ type: 'bar', data: [3.5,4.6,2.3,-3.6,1.5,1.3,3.0], barWidth: '42%', itemStyle: { color: '#22b8cf', borderRadius: [5,5,0,0] } }]
      });
    }
  }
}