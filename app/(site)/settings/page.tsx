import { SettingsForm } from '@/components/SettingsForm';

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">AI settings</h1>
      <p className="text-sm text-ink/75">
        Bring your own key for fast, full-photo analysis. Your key is kept only in this browser&apos;s local storage and is sent
        directly to the provider you pick, together with the photo. Neither ever passes through our server.
      </p>
      <p className="text-sm text-ink/75">
        No key? The check still works on the author&apos;s shared AI. It is slow (it queues, from seconds to a few minutes) and only
        receives colour measurements taken on your device, not the photo itself.
      </p>
      <SettingsForm />
    </div>
  );
}
