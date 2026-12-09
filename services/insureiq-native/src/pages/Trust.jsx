import { useWorkspace } from '@/lib/workspace';
import CapabilityRegister from '@/components/trust/CapabilityRegister';
import DataLifecycle from '@/components/trust/DataLifecycle';
import EncryptionModel from '@/components/trust/EncryptionModel';
import AccessProof from '@/components/trust/AccessProof';
import StandardsRegister from '@/components/trust/StandardsRegister';
import IntegrationCatalog from '@/components/trust/IntegrationCatalog';

export default function Trust() {
  const { agency, agencyId } = useWorkspace();

  return (
    <div className="rise space-y-9">
      <header>
        <p className="eyebrow">Security and provenance</p>
        <h1 className="display mt-1.5 text-[40px] leading-none">Trust</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          How the native workspace handles access and provenance, which services require enrollment, and where legacy encrypted-data recovery remains separate.
        </p>
      </header>

      <CapabilityRegister />
      <DataLifecycle />
      <EncryptionModel agency={agency} />
      <AccessProof agency={agency} agencyId={agencyId} />
      <StandardsRegister />
      <IntegrationCatalog />
    </div>
  );
}