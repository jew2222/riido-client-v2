import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '~/shared/ui';

// 변경 시작 UI: 타이핑 중 값은 React 로컬 상태(제출 전까지 서버 원본 불변),
// 제출은 Command가 소유한다. Query와의 조합은 Page가 담당한다.
export interface CreateProjectFormProps {
  pending?: boolean;
  onCreate: (name: string) => void;
}

export function CreateProjectForm({
  pending = false,
  onCreate,
}: CreateProjectFormProps) {
  const { t } = useTranslation(['project', 'common']);
  const [name, setName] = useState('');

  const trimmedName = name.trim();
  const canSubmit = trimmedName.length > 0 && !pending;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    onCreate(trimmedName);
    setName('');
  };

  return (
    <form className="flex items-center gap-2" onSubmit={handleSubmit}>
      <input
        aria-label={t('create.nameLabel')}
        className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-8 min-w-0 flex-1 rounded-lg border px-2.5 text-sm outline-none focus-visible:ring-3"
        disabled={pending}
        onChange={(event) => setName(event.target.value)}
        placeholder={t('create.placeholder')}
        value={name}
      />
      <Button disabled={!canSubmit} size="sm" type="submit">
        {pending ? t('create.pending') : t('actions.create', { ns: 'common' })}
      </Button>
    </form>
  );
}
