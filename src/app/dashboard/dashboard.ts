import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  Component,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { EChartsOption } from 'echarts';
import { NgxEchartsDirective } from 'ngx-echarts';

@Component({
  selector: 'app-dashboard',
  imports: [NgxEchartsDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly platformId = inject(PLATFORM_ID);

  readonly showChart = signal(false);

  chartOption: EChartsOption = {
    backgroundColor: 'transparent',
    textStyle: {
      color: '#e5e5e5',
    },
    title: {
      text: 'Skills Graph',
      subtext: 'Character relationship network',
      top: 'bottom',
      left: 'right',
      textStyle: { color: '#e5e5e5' },
      subtextStyle: { color: '#a3a3a3' },
    },
    tooltip: {},
    legend: [
      {
        data: ['A', 'B', 'C'],
        textStyle: { color: '#e5e5e5' },
      },
    ],
    series: [
      {
        name: 'Skills Graph',
        type: 'graph',
        layout: 'force',
        roam: true,
        label: {
          show: true,
          position: 'right',
          color: '#e5e5e5',
        },
        force: {
          repulsion: 100,
          edgeLength: 80,
        },
        data: [
          { name: 'Jean Valjean', symbolSize: 50, category: 0 },
          { name: 'Javert', symbolSize: 40, category: 1 },
          { name: 'Cosette', symbolSize: 35, category: 2 },
          { name: 'Marius', symbolSize: 35, category: 2 },
        ],
        links: [
          { source: 'Jean Valjean', target: 'Javert' },
          { source: 'Jean Valjean', target: 'Cosette' },
          { source: 'Cosette', target: 'Marius' },
        ],
        categories: [{ name: 'A' }, { name: 'B' }, { name: 'C' }],
        lineStyle: {
          color: 'source',
          curveness: 0.3,
        },
      },
    ],
  };

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => this.showChart.set(true));
    }
  }
}
