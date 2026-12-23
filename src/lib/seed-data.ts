import type { PostType, PostStatus } from '@/models/Post';
import type { ProjectStatus } from '@/models/Project';

export type SeedProject = {
  title: string;
  slug: string;
  shortDescription: string;
  techStack: string[];
  liveDemoUrl: string;
  githubUrl: string;
  coverImage: string;
  aiHint: string;
  isVisibleOnHome: boolean;
  isFeatured: boolean;
  displayOrder: number;
  status: ProjectStatus;
  linkedPostSlug?: string;
};

export type SeedPost = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt: string;
  tags: string[];
  type: PostType;
  status: PostStatus;
  isVisibleOnHome: boolean;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string;
  linkedProjectSlug?: string;
};

export const DEFAULT_SITE_CONFIG = {
  showProjectsSection: true,
  showRecentPostsSection: true,
  showSkillsSection: true,
  showAchievementsSection: true,
  showContactSection: true,
  maxHomeProjects: 6,
  maxHomePosts: 3,
};

export const INITIAL_PROJECTS: SeedProject[] = [
  {
    title: 'Scalable Media Management Cloud System',
    slug: 'scalable-media-management-cloud-system',
    shortDescription:
      'Built a production-ready media management and upload pipeline capable of handling thousands of concurrent uploads, background processing, thumbnail generation, and cloud storage with chunked resumable uploads and retry mechanisms.',
    techStack: [
      'Next.js',
      'PostgreSQL',
      'Shadcn UI',
      'AWS S3',
      'Spring Boot',
      'Java',
      'JPA',
      'Hibernate',
    ],
    liveDemoUrl: '',
    githubUrl: '',
    coverImage: 'https://placehold.co/600x400.png',
    aiHint: 'media management system dashboard preview',
    isVisibleOnHome: true,
    isFeatured: true,
    displayOrder: 1,
    status: 'PUBLISHED',
    linkedPostSlug: 'scalable-media-management-architecture',
  },
  {
    title: 'Cardexa — Multi-Tenant SaaS',
    slug: 'cardexa-multi-tenant-saas',
    shortDescription:
      'A web-based platform for managing organizations, employee data, ID card templates, and bulk ID card generation. Built with multi-tenant data isolation, JWT-based authentication, cloud file storage, and serverless PDF processing using AWS Lambda.',
    techStack: ['Next.js', 'MongoDB', 'JWT', 'AWS Lambda', 'AWS S3', 'Tailwind CSS', 'Shadcn UI'],
    liveDemoUrl: 'https://cardexa.co.in/',
    githubUrl: '',
    coverImage: 'https://placehold.co/600x400.png',
    aiHint: 'id card dashboard',
    isVisibleOnHome: true,
    isFeatured: true,
    displayOrder: 2,
    status: 'PUBLISHED',
    linkedPostSlug: 'cardexa-multi-tenant-saas-case-study',
  },
  {
    title: 'PC Bazzar - E-Commerce Platform',
    slug: 'pc-bazzar-e-commerce-platform',
    shortDescription:
      'Built and shipped a production-ready e-commerce platform for a client selling computer hardware. Designed an optimized MongoDB schema to handle complex component specs, implemented dynamic product filtering, and managed seamless cart state for a smooth user experience.',
    techStack: ['Next.js', 'React', 'MongoDB Atlas', 'Tailwind CSS', 'Shadcn UI'],
    liveDemoUrl: 'https://www.pcbazzar.in/',
    githubUrl: '',
    coverImage: 'https://placehold.co/600x400.png',
    aiHint: 'e-commerce store dashboard preview',
    isVisibleOnHome: true,
    isFeatured: true,
    displayOrder: 3,
    status: 'PUBLISHED',
    linkedPostSlug: 'pc-bazzar-mongodb-filtering-case-study',
  },
];

export const INITIAL_POSTS: SeedPost[] = [
  {
    title: 'Designing a Chunked Upload Pipeline for Scalable Cloud Media',
    slug: 'scalable-media-management-architecture',
    excerpt:
      'How I designed a resilient media ingestion pipeline using Spring Boot, PostgreSQL, and AWS S3 presigned multipart uploads with asynchronous thumbnail workers.',
    content: `## Problem Statement

Uploading large video and high-resolution image assets directly through an application server quickly saturates memory, worker threads, and request timeouts. When thousands of users upload concurrently, naive single-POST endpoints fail under load.

## Architecture Overview

1. **Client Chunking & Checksums:** Files are split into deterministic 5 MB chunks in the browser with per-part progress tracking and exponential backoff retries.
2. **Presigned Multipart URLs:** The Spring Boot API authorizes each upload session in PostgreSQL and issues short-lived AWS S3 presigned part URLs, keeping binary traffic off the API tier.
3. **Background Thumbnail Pipeline:** Once S3 completes the multipart merge, an event triggers background workers to generate responsive WebP thumbnails and extract metadata.

> **Key Takeaway:** Keeping heavy binary streams out of your JVM/Node API layer cuts server bandwidth cost and lets you scale upload concurrency horizontally.

## Idempotent Upload Completion

\`\`\`java
public MediaAsset completeUpload(UUID assetId, List<CompletedPartDto> parts) {
    MediaAsset asset = mediaRepository.findByIdForUpdate(assetId)
        .orElseThrow(() -> new NotFoundException("Upload session not found"));

    if (asset.getStatus() == MediaStatus.READY) {
        return asset; // Safe idempotent retry
    }

    s3Client.completeMultipartUpload(asset.getObjectKey(), asset.getUploadId(), parts);
    asset.markUploaded();
    return mediaRepository.save(asset);
}
\`\`\`

## Lessons Learned

- Always persist upload session state transitions (\`INITIATED -> UPLOADING -> PROCESSING -> READY\`) so interrupted clients can resume without re-uploading completed chunks.
- Enforce strict MIME magic-byte verification post-upload before marking assets publicly readable.
`,
    coverImage: 'https://placehold.co/1200x630.png',
    coverImageAlt: 'Scalable media management pipeline diagram',
    tags: ['Java', 'Spring Boot', 'AWS S3', 'System Design'],
    type: 'PROJECT_CASE_STUDY',
    status: 'PUBLISHED',
    isVisibleOnHome: true,
    seoTitle: 'Scalable Media Management Architecture Case Study',
    seoDescription:
      'Deep dive into chunked resumable uploads, AWS S3 multipart pipelines, and background processing in Java and Next.js.',
    publishedAt: '2025-02-15T10:00:00.000Z',
    linkedProjectSlug: 'scalable-media-management-cloud-system',
  },
  {
    title: 'Multi-Tenant Isolation & Serverless PDF Generation in Cardexa',
    slug: 'cardexa-multi-tenant-saas-case-study',
    excerpt:
      'Inside the architecture of Cardexa: enforcing strict organization-level isolation in MongoDB and offloading bulk ID card PDF rendering to AWS Lambda.',
    content: `## Multi-Tenancy Requirements

Cardexa serves multiple independent organizations and print vendors on shared infrastructure. Every query, storage prefix, and JWT claim must guarantee zero cross-tenant data leakage.

## Isolation Strategy

- **Tenant-Scoped JWTs:** Every authenticated request binds an immutable \`organizationId\` claim extracted server-side after signature verification.
- **Composite Indexing:** All tenant collections include \`organizationId\` as the leading field on compound indexes so isolation and query speed align naturally.
- **Isolated S3 Key Prefixes:** Organization logos, employee portraits, and generated PDF batches live under scoped keys (\`tenants/{orgId}/...\`).

## Offloading Bulk PDF Rendering to AWS Lambda

Generating hundreds of print-ready ID cards synchronously would block API routes. Instead, jobs dispatch batches to AWS Lambda workers:

\`\`\`typescript
type BatchRenderPayload = {
  organizationId: string;
  batchId: string;
  templateId: string;
  employeeIds: string[];
};
\`\`\`

Workers render high-DPI layouts, upload the resulting archive to S3, and update batch progress in MongoDB so the dashboard polls clean status updates.
`,
    coverImage: 'https://placehold.co/1200x630.png',
    coverImageAlt: 'Cardexa multi-tenant SaaS preview',
    tags: ['Next.js', 'MongoDB', 'AWS Lambda', 'Multi-Tenant'],
    type: 'PROJECT_CASE_STUDY',
    status: 'PUBLISHED',
    isVisibleOnHome: true,
    seoTitle: 'Cardexa Multi-Tenant SaaS Architecture Case Study',
    seoDescription:
      'How Cardexa enforces multi-tenant isolation with JWTs, MongoDB, AWS S3, and serverless PDF generation on AWS Lambda.',
    publishedAt: '2025-02-01T10:00:00.000Z',
    linkedProjectSlug: 'cardexa-multi-tenant-saas',
  },
  {
    title: 'Modeling Dynamic Hardware Specs & Fast Filtering in MongoDB',
    slug: 'pc-bazzar-mongodb-filtering-case-study',
    excerpt:
      'How PC Bazzar handles heterogeneous PC component specifications and sub-second faceted search filters on MongoDB Atlas.',
    content: `## Challenge: Heterogeneous Product Schemas

Computer hardware spans CPUs, GPUs, motherboards, PSUs, and cases—each with completely different technical attributes (socket type, TDP, VRAM, chipset, form factor).

## Attribute Pattern in MongoDB

Instead of creating sparse columns or dozens of separate collections, each product stores normalized filter attributes in an indexed array:

\`\`\`json
{
  "name": "Ryzen 7 7800X3D",
  "category": "cpu",
  "price": 38999,
  "specs": [
    { "k": "socket", "v": "AM5" },
    { "k": "cores", "v": "8" }
  ]
}
\`\`\`

Indexing \`{ category: 1, "specs.k": 1, "specs.v": 1, price: 1 }\` keeps faceted catalog filtering fast even as new component types are introduced from the admin catalog.
`,
    coverImage: 'https://placehold.co/1200x630.png',
    coverImageAlt: 'PC Bazzar e-commerce storefront',
    tags: ['MongoDB', 'Next.js', 'E-Commerce', 'Database Design'],
    type: 'PROJECT_CASE_STUDY',
    status: 'PUBLISHED',
    isVisibleOnHome: true,
    seoTitle: 'PC Bazzar MongoDB Schema & Filtering Case Study',
    seoDescription:
      'Modeling variable PC hardware specs with the MongoDB Attribute Pattern for fast e-commerce filtering.',
    publishedAt: '2025-01-18T10:00:00.000Z',
    linkedProjectSlug: 'pc-bazzar-e-commerce-platform',
  },
  {
    title: 'Hardening Next.js Admin Panels with Stateless HS256 Sessions',
    slug: 'hardening-nextjs-admin-panels',
    excerpt:
      'Practical security patterns for protecting single-admin Next.js App Router CMS routes using jose JWT cookies, Edge middleware, rate limiting, and Zod validation.',
    content: `## Defense in Depth for Admin Routes

Relying solely on client-side checks or static cookie flags is never enough for an admin CMS. Every sensitive surface should enforce verification across multiple layers:

1. **Edge Middleware Gate:** Intercept \`/admin/*\` and \`/api/admin/*\` early before Server Components or API handlers execute.
2. **Server-Side \`requireAdmin()\`:** Independently verify the signed \`HttpOnly\` HS256 JWT inside every server page and mutation route handler.
3. **Brute-Force Rate Limiting:** Track failed login attempts per client IP on \`/api/admin/login\` and return \`429 Too Many Requests\` with \`Retry-After\`.
4. **Strict Input & Output Boundaries:** Validate payloads with Zod and sanitize rendered Markdown via \`rehype-sanitize\` to prevent stored XSS.

\`\`\`ts
const token = await new SignJWT({ email, role: 'admin' })
  .setProtectedHeader({ alg: 'HS256' })
  .setExpirationTime('7d')
  .sign(secretKey);
\`\`\`

Keeping authentication stateless with \`jose\` ensures Edge middleware and Node.js route handlers share identical verification semantics with zero extra database roundtrips.
`,
    coverImage: 'https://placehold.co/1200x630.png',
    coverImageAlt: 'Next.js Admin Security Architecture',
    tags: ['Next.js', 'Security', 'TypeScript', 'Authentication'],
    type: 'BLOG',
    status: 'PUBLISHED',
    isVisibleOnHome: true,
    seoTitle: 'Hardening Next.js Admin Panels with Stateless HS256 Sessions',
    seoDescription:
      'Defense-in-depth guide for securing Next.js App Router admin routes with jose, middleware, Zod, and rate limiting.',
    publishedAt: '2025-03-01T10:00:00.000Z',
  },
];
