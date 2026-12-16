import { ImageResponse } from '@vercel/og';
import type { NextRequest } from 'next/server';
import { getReport } from '@/src/lib/report-store';
import type { ReportResult } from '@/src/lib/cost-engine';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let monthlySavings = 0;
  let currentModelName = '';
  let recommendedModelName = '';

  try {
    const report = await getReport(id);
    if (report) {
      const results = report.results_data as ReportResult;
      monthlySavings = results.totalCurrentCost - results.totalOptimisedCost;
      const firstLine = results.lines[0];
      if (firstLine) {
        currentModelName = firstLine.currentModel.displayName;
        recommendedModelName = firstLine.recommendedModel.displayName;
      }
    }
  } catch {
    // fall through to default OG
  }

  const savingsStr = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(monthlySavings);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
          fontFamily: 'sans-serif',
          padding: '60px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '24px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: '#a5b4fc',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            TokenSaver
          </div>

          <div
            style={{
              fontSize: 80,
              fontWeight: 900,
              color: '#4ade80',
              lineHeight: 1,
            }}
          >
            Save {savingsStr}/mo
          </div>

          {currentModelName && recommendedModelName && currentModelName !== recommendedModelName && (
            <div
              style={{
                fontSize: 32,
                color: '#94a3b8',
                display: 'flex',
                gap: '12px',
                alignItems: 'center',
              }}
            >
              <span style={{ color: '#f87171' }}>{currentModelName}</span>
              <span style={{ color: '#64748b' }}>→</span>
              <span style={{ color: '#4ade80' }}>{recommendedModelName}</span>
            </div>
          )}

          <div
            style={{
              fontSize: 28,
              color: '#64748b',
              marginTop: 8,
            }}
          >
            Found by TokenSaver
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
