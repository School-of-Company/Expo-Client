import { PublicSurveyContainer } from '@/features/survey-answer';

const PublicSurveyPage = ({ expoId }: { expoId: string }) => {
  return (
    <main className="flex min-h-screen flex-col bg-background-primary px-20">
      <PublicSurveyContainer expoId={expoId} />
    </main>
  );
};

export default PublicSurveyPage;
