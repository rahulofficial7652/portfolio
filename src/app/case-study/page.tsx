// import Link from 'next/link';
// import Image from 'next/image';
// import { ArrowRight, Clock, Layers3 } from 'lucide-react';
// import { listArticles } from '@/lib/articles';

// export const dynamic = 'force-dynamic';

// export default async function CaseStudyPage() {
//   const articles = await listArticles({ includeDrafts: false, type: 'CASE_STUDY' });

//   return (
//     <main className="min-h-screen bg-white">
//       <section className="relative overflow-hidden border-b border-slate-100">
//         <div className="absolute left-1/2 top-0 -z-10 h-[420px] w-[800px] -translate-x-1/2 rounded-full bg-blue-50/70 blur-3xl" />
//         <div className="mx-auto max-w-6xl px-6 pb-20 pt-24 text-center md:pb-28 md:pt-32">
//           <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
//             <Layers3 size={16} /> Engineering Case Studies
//           </div>
//           <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight text-slate-900 md:text-6xl md:leading-[1.1]">
//             Behind the systems
//             <span className="text-blue-600"> I build.</span>
//           </h1>
//           <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-500 md:text-lg">
//             Detailed breakdowns of the systems I build, the problems I face, the engineering decisions I make, what fails, and what I learn.
//           </p>
//         </div>
//       </section>

//       <section className="bg-[#f8faff] py-20 md:py-28">
//         <div className="mx-auto max-w-6xl px-6">
//           <div className="mb-12">
//             <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">Selected Work</p>
//             <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Engineering Case Studies</h2>
//             <p className="mt-4 max-w-2xl leading-7 text-slate-500">A deeper look into how I approach real engineering problems, architecture decisions, failures, and trade-offs.</p>
//           </div>

//           <div className="space-y-8">
//             {articles.map((study) => (
//               <Link href={`/case-study/${study.slug}`} key={study.slug} className="group grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-950/5 md:grid-cols-[1.1fr_0.9fr]">
//                 <div className="relative min-h-[280px] overflow-hidden bg-slate-100 md:min-h-[420px]">
//                   {study.coverImage ? (
//                     <Image src={study.coverImage} alt={study.coverImageAlt || study.title} fill className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
//                   ) : null}
//                   <div className="absolute left-5 top-5 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">Case Study</div>
//                 </div>

//                 <div className="flex flex-col justify-center p-7 md:p-10 lg:p-12">
//                   <div className="mb-5 flex items-center gap-2 text-sm text-slate-400">
//                     <Clock size={15} /> {study.readingTime} min read
//                   </div>
//                   <h3 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{study.title}</h3>
//                   <p className="mt-5 text-base leading-8 text-slate-500">{study.excerpt}</p>
//                   <div className="mt-7 flex flex-wrap gap-2">
//                     {study.tags.map((tag) => (
//                       <span key={tag} className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">{tag}</span>
//                     ))}
//                   </div>
//                   <div className="mt-9 inline-flex items-center gap-2 font-semibold text-blue-600">
//                     Read full case study
//                     <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
//                   </div>
//                 </div>
//               </Link>
//             ))}
//           </div>
//         </div>
//       </section>
//     </main>
//   );
// }

import React from 'react'

const page = () => {
  return (
    <div className='flex justify-center items-center text-xl'>This page is under construction</div>
  )
}

export default page