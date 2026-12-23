import { redirect } from 'next/navigation';

export default function CaseStudyIndexRedirect() {
  redirect('/blog?type=PROJECT_CASE_STUDY');
}
