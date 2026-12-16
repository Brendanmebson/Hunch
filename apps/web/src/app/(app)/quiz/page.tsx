import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { QuizScreen } from '@/features/quiz/quiz-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Daily quiz',
  description: 'One football quiz a day. Beat your friends.',
  index: false,
});

const QuizPage = () => <QuizScreen />;

export default QuizPage;
