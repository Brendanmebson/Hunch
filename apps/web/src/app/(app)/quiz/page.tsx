import type { Metadata } from 'next';
import { QuizScreen } from '@/features/quiz/quiz-screen';

export const metadata: Metadata = { title: 'Daily quiz' };

const QuizPage = () => <QuizScreen />;

export default QuizPage;
