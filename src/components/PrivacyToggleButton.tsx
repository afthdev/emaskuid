import { Eye, EyeOff } from 'lucide-react';
import { usePrivacyStore } from '../stores/privacyStore';

interface PrivacyToggleButtonProps {
  testId: string;
}

/** App-bar eye button that toggles masking of the savings nominals. */
export function PrivacyToggleButton({ testId }: PrivacyToggleButtonProps) {
  const hidden = usePrivacyStore((s) => s.hidden);
  const toggle = usePrivacyStore((s) => s.toggle);
  const label = hidden ? 'Tampilkan nominal' : 'Sembunyikan nominal';

  return (
    <button
      type="button"
      className="icon-btn"
      data-testid={testId}
      aria-label={label}
      aria-pressed={hidden}
      title={label}
      onClick={toggle}
    >
      {hidden ? <EyeOff size={22} /> : <Eye size={22} />}
    </button>
  );
}
