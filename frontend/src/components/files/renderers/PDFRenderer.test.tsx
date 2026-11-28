// @vitest-environment jsdom

import { render, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ getDocument: vi.fn(), destroy: vi.fn() }))

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: { workerSrc: '' },
  getDocument: mocks.getDocument,
}))

import { PDFRenderer } from './PDFRenderer'

describe('PDFRenderer loading lifecycle', () => {
  beforeEach(() => {
    mocks.destroy.mockReset().mockResolvedValue(undefined)
    mocks.getDocument.mockReset().mockImplementation(() => ({
      promise: new Promise(() => {}),
      destroy: mocks.destroy,
    }))
  })

  it('uses the document options API and releases each loading task', async () => {
    const view = render(<PDFRenderer url="/first.pdf" />)
    expect(mocks.getDocument).toHaveBeenCalledWith({ url: '/first.pdf' })

    view.rerender(<PDFRenderer url="/second.pdf" />)
    await waitFor(() => expect(mocks.destroy).toHaveBeenCalledTimes(1))
    expect(mocks.getDocument).toHaveBeenLastCalledWith({ url: '/second.pdf' })

    view.unmount()
    await waitFor(() => expect(mocks.destroy).toHaveBeenCalledTimes(2))
  })
})
