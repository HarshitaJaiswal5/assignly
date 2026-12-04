'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UploadGigForm } from '@/components/UploadGigForm/UploadGigForm';
import type {
  CreateAssignmentPayload,
  UploadAssignmentFiles,
} from '@/types/uploadAssignments.types';
import { useCreateAssignment } from '@/hooks/assignment/useUploadAssignment';

export default function UploadPage() {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);

  const createAssignment = useCreateAssignment();

  const handleCreateAssignment = async (
    payload: CreateAssignmentPayload,
    files: UploadAssignmentFiles
  ) => {
    setNotice(null);

    try {
      const response = await createAssignment.mutateAsync(payload);

      const assignmentId = response.data.id;

      router.push(`/Assignment/${assignmentId}`);
    } catch (error) {
      console.error('Failed to create assignment:', error);

      setNotice(
        error instanceof Error ? error.message : 'Failed to create assignment.'
      );

      throw error;
    }
  };

  return (
    <main className="min-h-screen bg-background">
      {notice && (
        <p className="mx-auto max-w-5xl px-4 pt-3 text-sm text-red-500">
          {notice}
        </p>
      )}

      <UploadGigForm
        onSubmit={handleCreateAssignment}
        onCancel={() => router.back()}
        isSubmitting={createAssignment.isPending}
      />
    </main>
  );
}