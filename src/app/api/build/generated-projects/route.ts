import { NextResponse, NextRequest } from 'next/server';
import { guardBuildApi, resolveBuildOwnerId } from '@/lib/build/api-guard';
import {
  GENERATED_PROJECT_CONFIRMATION,
  parseGeneratedProject,
  type GeneratedProjectPlan,
} from '@/lib/build/generated-project-contract';
import { executeGeneratedProject } from '@/lib/build/generated-project-executor';
import { generatedExecutionReadiness } from '@/lib/build/generated-execution-policy';
import { isBuildOperator } from '@/lib/build/operator';
import { authorizeBuildOwner } from '@/lib/build/generated-project-route';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

const OPERATOR_REQUIRED =
  'Generated project execution requires an allowlisted operator in KNOUX_BUILD_OPERATOR_IDS.';

/** GET /api/build/generated-projects — check if execution is enabled. */
export async function GET() {
  const denied = await guardBuildApi(new NextRequest('http://localhost'), { scope: 'write' });
  if (denied) return denied;

  const ownerId = await resolveBuildOwnerId();
  if (!ownerId) {
    return NextResponse.json(
      { enabled: false, message: 'Sign in to use generated project execution.' },
      { status: 401 },
    );
  }

  if (!isBuildOperator(ownerId)) {
    return NextResponse.json(
      {
        enabled: false,
        message: OPERATOR_REQUIRED,
      },
      { status: 403 },
    );
  }

  const readiness = generatedExecutionReadiness();
  if (!readiness.enabled) {
    return NextResponse.json(
      { enabled: false, message: readiness.message },
      { status: readiness.status },
    );
  }

  return NextResponse.json({
    enabled: true,
    message: 'Trusted static execution is enabled for this allowlisted operator.',
  });
}

/** POST /api/build/generated-projects — apply a reviewed static project. */
export async function POST(request: NextRequest) {
  const owner = await authorizeBuildOwner(request, 'Sign in to apply generated projects.');
  if (!owner.ok) return owner.response;

  // A same-origin write boundary: a browser session cookie must not be usable
  // from another origin. The UI sends Origin on every POST; a bare cross-site
  // submission does not carry this deployment's exact origin.
  const origin = request.headers.get('origin');
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json(
      { error: 'cross-origin-denied', message: 'Generated project execution must be same-origin.' },
      { status: 403 },
    );
  }

  if (!isBuildOperator(owner.ownerId)) {
    return NextResponse.json(
      {
        error: 'operator-required',
        message: OPERATOR_REQUIRED,
      },
      { status: 403 },
    );
  }

  const readiness = generatedExecutionReadiness();
  if (!readiness.enabled) {
    return NextResponse.json(
      { error: 'execution-disabled', message: readiness.message },
      { status: readiness.status },
    );
  }

  let body: { operationId: string; artifact: GeneratedProjectPlan; confirmation: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: 'invalid-body',
        message: 'Expected a JSON body with operationId, artifact, and confirmation.',
      },
      { status: 400 },
    );
  }

  if (body.confirmation !== GENERATED_PROJECT_CONFIRMATION) {
    return NextResponse.json(
      {
        error: 'invalid-confirmation',
        message: `Confirmation must be exactly: ${GENERATED_PROJECT_CONFIRMATION}`,
      },
      { status: 403 },
    );
  }

  let artifact: GeneratedProjectPlan;
  try {
    artifact = parseGeneratedProject(body.artifact);
  } catch (err) {
    return NextResponse.json(
      {
        error: 'invalid-artifact',
        message: err instanceof Error ? err.message : 'Invalid generated project artifact.',
      },
      { status: 400 },
    );
  }

  try {
    const receipt = await executeGeneratedProject({
      root: readiness.root,
      ownerId: owner.ownerId,
      operationId: body.operationId,
      artifact,
      parentOrigin: new URL(request.url).origin,
    });
    return NextResponse.json({ receipt });
  } catch (err) {
    return NextResponse.json(
      {
        error: 'execution-failed',
        message: err instanceof Error ? err.message : 'Generated project execution failed.',
      },
      { status: 500 },
    );
  }
}
