import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Project } from '../../types/project'

interface ProjectCardProps {
  project: Project
  index: number
}

function ProjectCard({ project, index }: ProjectCardProps) {
  // simpan src yang gagal, supaya gambar baru tetap dicoba dimuat
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(project.image) && failedSrc !== project.image

  return (
    <article className="group min-w-0">
      <Link
        to={`/work/${project.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-primary)]"
        aria-label={`View project: ${project.title}`}
      >
        {/* Gambar proyek */}
        <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-blue-light)]">
          {showImage ? (
            <img
              src={project.image}
              alt={project.title}
              decoding="async"
              onError={() => setFailedSrc(project.image)}
              className="h-full w-full object-cover transition-[filter,scale,transform] duration-700 ease-out group-focus-within:scale-[1.045] group-hover:scale-[1.045] motion-reduce:transition-none [@media(hover:hover)]:grayscale [@media(hover:hover)]:group-focus-within:grayscale-0 [@media(hover:hover)]:group-hover:grayscale-0"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center px-6 text-center font-display text-2xl text-[var(--color-primary)]">
              {project.title}
            </div>
          )}

          {/* opacity terpisah: aman di Tailwind v3 maupun v4 */}
          <div className="pointer-events-none absolute inset-0 bg-[var(--color-primary)] opacity-0 transition-opacity duration-500 group-focus-within:opacity-10 group-hover:opacity-10" />

          <div className="absolute left-4 top-4 bg-white/90 px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-[var(--color-primary)] backdrop-blur-sm">
            PROJECT / {String(index + 1).padStart(2, '0')}
          </div>

          <div
            aria-hidden="true"
            className="absolute bottom-4 right-4 flex h-11 w-11 translate-y-2 items-center justify-center bg-[var(--color-primary)] text-white opacity-0 transition-all duration-300 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <ArrowUpRight size={19} strokeWidth={1.5} />
          </div>
        </div>

        {/* Informasi proyek (transparan) */}
        <div className="flex items-start justify-between gap-4 pt-5">
          <div className="min-w-0 break-words">
            <p className="eyebrow mb-3 flex items-center gap-2 text-[var(--color-muted)]">
              <span className="h-px w-5 shrink-0 bg-[var(--color-primary)]" />
              {project.category}
            </p>

            <h3 className="font-display text-2xl font-semibold tracking-[-0.04em] transition-colors duration-300 group-hover:text-[var(--color-primary)] md:text-3xl">
              {project.title}
            </h3>

            <p className="mt-3 max-w-md text-sm leading-7 text-[var(--color-muted)]">
              {project.description}
            </p>
          </div>

          <span className="shrink-0 pt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--color-muted)]">
            {project.year}
          </span>
        </div>
      </Link>
    </article>
  )
}

export default ProjectCard