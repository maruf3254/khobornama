
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiUser,
  FiFileText
} from 'react-icons/fi'
import { toast } from 'react-toastify'

import { newsAPI } from '../services/api'
import NewsCard from '../components/NewsCard'

const SITE_NAME = 'খবরনামা'
const DEFAULT_IMAGE = 'https://i.imgur.com/Xkp2QhW.png'
const LIMIT = 12

const getRoleName = role => {
  if (role === 'admin') return 'খবরনামা'
  if (role === 'sub-editor') return 'সহ-সম্পাদক'
  return 'খবরনামা'
}

const getNewsArray = response => {
  const data = response?.data?.data

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.news)) return data.news
  if (Array.isArray(data?.articles)) return data.articles

  return []
}

const formatBanglaNumber = value =>
  Number(value || 0).toLocaleString('bn-BD')

const AuthorSkeleton = () => (
  <main className='min-h-screen bg-[#F8F7F4]'>
    <div className='max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      <div className='h-5 w-28 bg-black/10 animate-pulse mb-8' />

      <div className='bg-white border border-[#202020]/10 p-6 sm:p-9'>
        <div className='flex flex-col sm:flex-row items-center gap-5'>
          <div className='w-24 h-24 rounded-full bg-black/10 animate-pulse' />

          <div className='space-y-3 text-center sm:text-left'>
            <div className='h-7 w-48 bg-black/10 animate-pulse' />
            <div className='h-4 w-28 bg-black/10 animate-pulse' />
            <div className='h-4 w-36 bg-black/10 animate-pulse' />
          </div>
        </div>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10'>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className='bg-white animate-pulse'>
            <div className='aspect-[16/9] bg-black/10' />
            <div className='p-4 space-y-3'>
              <div className='h-5 bg-black/10' />
              <div className='h-5 w-3/4 bg-black/10' />
              <div className='h-3 w-1/3 bg-black/10' />
            </div>
          </div>
        ))}
      </div>
    </div>
  </main>
)

const AuthorNews = () => {
  const { authorId } = useParams()

  const [author, setAuthor] = useState(null)
  const [news, setNews] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalNews, setTotalNews] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)


  // console.log(news)
  useEffect(() => {
    let active = true

    const fetchAuthorNews = async () => {
      setLoading(true)
      setError(false)

      try {
        const response = await newsAPI.getByAuthor(authorId, {
          page,
          limit: LIMIT
        })

        if (!active) return

        const data = response?.data?.data

        const authorData =
          data?.author || response?.data?.author || null

        const newsData = getNewsArray(response)

        if (!authorData) {
          throw new Error('লেখকের তথ্য পাওয়া যায়নি')
        }

        setAuthor(authorData)
        setNews(newsData) 
        setTotalPages(
          Number(response?.data?.totalPages) || 1
        )
        setTotalNews(
          Number(response?.data?.total) || newsData.length
        )

        document.title = `${authorData.name || 'লেখক'}-এর সব সংবাদ | ${SITE_NAME}`

        const description = `${authorData.name || 'লেখক'}-এর প্রকাশিত সংবাদ ও প্রতিবেদন পড়ুন খবরনামায়।`

        let meta = document.querySelector(
          'meta[name="description"]'
        )

        if (!meta) {
          meta = document.createElement('meta')
          meta.setAttribute('name', 'description')
          document.head.appendChild(meta)
        }

        meta.setAttribute('content', description)

        let canonical = document.querySelector(
          'link[rel="canonical"]'
        )

        if (!canonical) {
          canonical = document.createElement('link')
          canonical.setAttribute('rel', 'canonical')
          document.head.appendChild(canonical)
        }

        canonical.setAttribute(
          'href',
          `${window.location.origin}/author/${authorId}`
        )
      } catch (err) {
        console.error('Author news fetch error:', err)

        if (active) {
          setAuthor(null)
          setNews([])
          setError(true)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    if (authorId) {
      fetchAuthorNews()
    }

    return () => {
      active = false
    }
  }, [authorId, page])

  const handlePageChange = nextPage => {
    if (
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === page
    ) {
      return
    }

    setPage(nextPage)
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  if (loading) return <AuthorSkeleton />

  if (error || !author) {
    return (
      <main className='min-h-[65vh] flex items-center justify-center px-4 bg-[#F8F7F4]'>
        <div className='text-center max-w-lg'>
          <div className='w-16 h-16 mx-auto rounded-full bg-[#34483C]/10 flex items-center justify-center mb-5'>
            <FiUser size={28} className='text-[#34483C]' />
          </div>

          <p className='text-xs font-bold tracking-wider text-[#34483C] mb-3'>
            লেখক পাওয়া যায়নি
          </p>

          <h1 className='text-2xl sm:text-3xl font-bold text-[#202020]'>
            দুঃখিত, লেখকের তথ্য পাওয়া যায়নি।
          </h1>

          <p className='text-sm text-[#77736D] mt-3'>
            লেখকের প্রোফাইলটি সরিয়ে ফেলা হয়ে থাকতে পারে অথবা লিংকটি সঠিক নয়।
          </p>

          <Link
            to='/'
            className='inline-flex items-center gap-2 mt-7 px-6 py-3 bg-[#34483C] text-white text-sm font-semibold hover:bg-[#202020] transition-colors'
          >
            <FiArrowLeft />
            প্রচ্ছদে ফিরে যান
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className='min-h-screen bg-[#F8F7F4] text-[#202020]'>
      {/* Top Navigation */}

      <div className='bg-white border-b border-[#202020]/10'>
        <div className='max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between py-3'>
            <Link
              to='/'
              className='inline-flex items-center gap-2 text-sm font-semibold text-[#34483C] hover:text-[#202020] transition-colors'
            >
              <FiArrowLeft />
              প্রচ্ছদ
            </Link>

            <span className='text-xs font-semibold text-[#77736D]'>
              খবরনামা / লেখক
            </span>
          </div>
        </div>
      </div>

      <div className='max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12'>

        {/* Author Profile */}

        <section className='bg-white border border-[#202020]/10 p-6 sm:p-9'>
          <div className='flex flex-col sm:flex-row items-center sm:items-center gap-5 sm:gap-7'>

            {/* Avatar */}

            <div className='w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-[#34483C]/10 border-4 border-[#34483C]/10 shrink-0 flex items-center justify-center'>
              {author.avatar ? (
                <img
                  src={author.avatar}
                  alt={author.name || 'লেখক'}
                  className='w-full h-full object-cover'
                />
              ) : (
                <FiUser size={42} className='text-[#34483C]' />
              )}
            </div>

            {/* Author Information */}

            <div className='text-center sm:text-left min-w-0'>
              <p className='text-xs font-bold tracking-wider text-[#34483C] mb-2'>
                লেখক পরিচিতি
              </p>

              <h1 className='text-2xl sm:text-3xl font-bold text-[#202020] break-words'>
                {author.name || 'খবরনামা ডেস্ক'}
              </h1>

              <p className='text-sm text-[#77736D] mt-2'>
                {getRoleName(author.role)}
              </p>

              <div className='flex items-center justify-center sm:justify-start gap-2 mt-4 text-sm text-[#77736D]'>
                <FiFileText className='text-[#34483C]' />
                <span>
                  মোট প্রকাশিত সংবাদ:
                </span>
                <span className='font-bold text-[#34483C]'>
                  {formatBanglaNumber(totalNews)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* News Section */}

        <section className='mt-10 sm:mt-14'>
          <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 pb-4 border-b border-[#202020]/15'>
            <div>
              <p className='text-xs font-bold text-[#34483C] mb-2'>
                লেখকের প্রতিবেদন
              </p>

              <h2 className='text-2xl sm:text-3xl font-bold'>
                {author.name || 'লেখক'}-এর সব সংবাদ
              </h2>
            </div>

            <p className='text-sm text-[#77736D]'>
              পৃষ্ঠা {formatBanglaNumber(page)} / {formatBanglaNumber(totalPages)}
            </p>
          </div>

          {news.length > 0 ? (
            <>
              <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7'>
                {news.map(item => (
                  <NewsCard
                    key={item._id}
                    news={item}
                    variant='default'
                  />
                ))}
              </div>

              {/* Pagination */}

              {totalPages > 1 && (
                <div className='flex flex-wrap items-center justify-center gap-2 mt-12'>

                  <button
                    type='button'
                    disabled={page === 1}
                    onClick={() => handlePageChange(page - 1)}
                    className='inline-flex items-center gap-2 px-4 py-3 border border-[#202020]/15 text-sm font-semibold text-[#34483C] hover:bg-[#34483C] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[#34483C] transition-colors'
                  >
                    <FiArrowLeft />
                    আগের পৃষ্ঠা
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  )
                    .filter(number =>
                      number === 1 ||
                      number === totalPages ||
                      Math.abs(number - page) <= 1
                    )
                    .map((number, index, array) => (
                      <div key={number} className='flex items-center gap-2'>
                        {index > 0 &&
                          number - array[index - 1] > 1 && (
                            <span className='text-[#88827A] px-1'>
                              ...
                            </span>
                          )}

                        <button
                          type='button'
                          onClick={() => handlePageChange(number)}
                          aria-current={
                            page === number ? 'page' : undefined
                          }
                          className={`w-11 h-11 text-sm font-bold border transition-colors ${
                            page === number
                              ? 'bg-[#34483C] border-[#34483C] text-white'
                              : 'bg-white border-[#202020]/15 text-[#34483C] hover:bg-[#34483C]/10'
                          }`}
                        >
                          {formatBanglaNumber(number)}
                        </button>
                      </div>
                    ))}

                  <button
                    type='button'
                    disabled={page === totalPages}
                    onClick={() => handlePageChange(page + 1)}
                    className='inline-flex items-center gap-2 px-4 py-3 border border-[#202020]/15 text-sm font-semibold text-[#34483C] hover:bg-[#34483C] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[#34483C] transition-colors'
                  >
                    পরের পৃষ্ঠা
                    <FiArrowRight />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className='bg-white border border-[#202020]/10 py-16 px-5 text-center'>
              <FiFileText
                size={36}
                className='mx-auto text-[#34483C]/50 mb-4'
              />

              <h3 className='text-xl font-bold text-[#202020]'>
                কোনো সংবাদ পাওয়া যায়নি
              </h3>

              <p className='text-sm text-[#77736D] mt-2'>
                এই লেখকের এখনো কোনো প্রকাশিত সংবাদ নেই।
              </p>

              <Link
                to='/latest'
                className='inline-flex items-center gap-2 mt-6 text-sm font-semibold text-[#34483C] hover:text-[#202020]'
              >
                সর্বশেষ সংবাদ দেখুন
                <FiArrowUpRight />
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default AuthorNews
