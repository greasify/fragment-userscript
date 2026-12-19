const PREVIEW_ATTR = 'data-fragment-nft-preview'
const USERNAME_PATH = /^\/username\/([^/]+)\/?$/
const NUMBER_PATH = /^\/number\/(\d+)\/?$/

type NftKind = 'username' | 'number'

type NftTarget = {
  kind: NftKind
  id: string
}

const parseNftTarget = (pathname: string): NftTarget | null => {
  const usernameMatch = pathname.match(USERNAME_PATH)
  const username = usernameMatch?.[1]
  if (username) {
    return {
      kind: 'username',
      id: decodeURIComponent(username).toLowerCase(),
    }
  }

  const numberMatch = pathname.match(NUMBER_PATH)
  const number = numberMatch?.[1]
  if (number) {
    return {
      kind: 'number',
      id: number,
    }
  }

  return null
}

const parseNftHref = (href: string): NftTarget | null => {
  const url = new URL(href, location.origin)
  if (url.origin !== location.origin) return null

  return parseNftTarget(url.pathname)
}

const buildImageUrl = (target: NftTarget): string => {
  return `https://nft.fragment.com/${target.kind}/${target.id}.webp`
}

const getImageUrl = (target: NftTarget): string => {
  const expected = buildImageUrl(target)
  const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content')

  if (ogImage === expected) return ogImage

  return expected
}

const getPreviewLabel = (target: NftTarget): string => {
  if (target.kind === 'username') return `@${target.id}`

  return `+${target.id}`
}

const removePreview = (section: HTMLElement, column: HTMLElement): void => {
  column.remove()
  section.classList.remove('tm-auction-thumbed-section')
}

const createPreviewColumn = (target: NftTarget, imageUrl: string): HTMLElement => {
  const column = document.createElement('div')
  column.className = 'tm-section-auction-thumb-column'
  column.setAttribute(PREVIEW_ATTR, '')

  const thumb = document.createElement('div')
  thumb.className = 'tm-section-auction-thumb'

  const link = document.createElement('a')
  link.href = imageUrl
  link.target = '_blank'
  link.rel = 'noopener noreferrer'

  const image = document.createElement('img')
  image.className = 'tm-section-auction-image'
  image.src = imageUrl
  image.alt = getPreviewLabel(target)
  image.decoding = 'async'

  link.append(image)
  thumb.append(link)
  column.append(thumb)

  return column
}

const removeTableThumb = (row: HTMLTableRowElement, cell: HTMLElement, image: HTMLImageElement): void => {
  image.remove()
  cell.classList.remove('table-cell-thumbed')
  row.classList.remove('table-row-thumbed')
}

const injectTableThumb = (row: HTMLTableRowElement): void => {
  if (row.querySelector('.tm-cell-thumb')) return

  const cell = row.querySelector<HTMLAnchorElement>('td:first-child a.table-cell')
  if (!cell) return

  const target = parseNftHref(cell.getAttribute('href') ?? '')
  if (!target) return

  const image = document.createElement('img')
  image.className = 'tm-cell-thumb'
  image.src = buildImageUrl(target)
  image.alt = getPreviewLabel(target)
  image.loading = 'lazy'
  image.decoding = 'async'
  image.setAttribute(PREVIEW_ATTR, '')

  image.addEventListener('error', () => {
    removeTableThumb(row, cell, image)
  })

  cell.classList.add('table-cell-thumbed')
  cell.prepend(image)
}

export const injectNftPreview = (): void => {
  const target = parseNftTarget(location.pathname)
  if (!target) return

  const section = document.querySelector<HTMLElement>('.tm-auction-section')
  if (!section) return

  if (section.querySelector('.tm-section-auction-thumb-column')) return

  const header = section.querySelector('.tm-section-header')
  if (!header) return

  const imageUrl = getImageUrl(target)
  const column = createPreviewColumn(target, imageUrl)
  const image = column.querySelector('img')

  image?.addEventListener('error', () => {
    removePreview(section, column)
  })

  section.classList.add('tm-auction-thumbed-section')
  header.after(column)
}

export const injectTableThumbs = (): void => {
  const rows = document.querySelectorAll<HTMLTableRowElement>('tr.tm-row-selectable')
  rows.forEach(row => injectTableThumb(row))
}

export const watchNftPreview = (): void => {
  const injectAll = (): void => {
    injectNftPreview()
    injectTableThumbs()
  }

  injectAll()

  const container = document.querySelector('#aj_content') ?? document.documentElement
  let scheduled = false

  const observer = new MutationObserver(() => {
    if (scheduled) return

    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      injectAll()
    })
  })

  observer.observe(container, { childList: true, subtree: true })
}
