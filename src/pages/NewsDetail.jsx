import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiCalendar,
  FiClock,
  FiEye,
  FiShare2
} from 'react-icons/fi'
import { toast } from 'react-toastify'

import { newsAPI } from '../services/api'
import NewsCard from '../components/NewsCard'

// ========================================
// Helpers
// ========================================

const CATEGORY_LABELS = {
  national: 'জাতীয়',
  politics: 'রাজনীতি',
  economy: 'অর্থনীতি',
  international: 'আন্তর্জাতিক',
  country: 'সারাদেশ',
  sports: 'খেলাধুলা',
  religion: 'ধর্ম',
  health: 'স্বাস্থ্য',
  video: 'ভিডিও',
  column: 'কলাম',
  feature: 'ফিচার',
  opinion: 'মতামত',
  literature: 'সাহিত্য',
  'law-court': 'আইন ও আদালত',
  law: 'আইন ও আদালত',
  education: 'শিক্ষা ও শিক্ষাঙ্গন',
  entertainment: 'বিনোদন',
  agriculture: 'কৃষি',
  expatriates: 'প্রবাস',
  lifestyle: 'লাইফস্টাইল',
  others: 'অন্যান্য'
}

const SITE_NAME = 'খবরনামা'
const SITE_URL = 'https://khobornama.com'
const DEFAULT_IMAGE = 'https://i.imgur.com/Xkp2QhW.png'

const getCategoryName = category => {
  if (!category) return 'অন্যান্য'

  return CATEGORY_LABELS[String(category).toLowerCase()] || category
}

const formatBanglaDate = date => {
  if (!date) return ''

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return ''

  return new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Dhaka'
  }).format(parsed)
}

const formatBanglaNumber = value => {
  return Number(value || 0).toLocaleString('bn-BD')
}

const getNewsArray = response => {
  const data = response?.data?.data

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.news)) return data.news
  if (Array.isArray(data?.articles)) return data.articles
  if (Array.isArray(data?.items)) return data.items

  return []
}

const getNewsData = response => {
  return (
    response?.data?.data?.news ||
    response?.data?.data?.article ||
    response?.data?.data ||
    null
  )
}

// ========================================
// SEO Metadata
// ========================================

const updateMetaTag = (attribute, key, content) => {
  if (!content) return

  let element = document.querySelector(`meta[${attribute}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

const updateLinkTag = (rel, href) => {
  let element = document.querySelector(`link[rel="${rel}"]`)

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

const updateArticleSEO = news => {
  if (!news) return

  const title = news.title || SITE_NAME
  const description = (news.summary || news.title || 'খবরনামা — সময়ের সত্য কথন')
    .replace(/<[^>]*>/g, '')
    .slice(0, 200)

  const image = news.image || DEFAULT_IMAGE
  const url = `${SITE_URL}/news/${news.slug}`

  document.title = `${title} | ${SITE_NAME}`

  updateMetaTag('name', 'description', description)
  updateMetaTag('name', 'robots', 'index, follow')

  updateMetaTag('property', 'og:type', 'article')
  updateMetaTag('property', 'og:site_name', SITE_NAME)
  updateMetaTag('property', 'og:title', title)
  updateMetaTag('property', 'og:description', description)
  updateMetaTag('property', 'og:image', image)
  updateMetaTag('property', 'og:image:secure_url', image)
  updateMetaTag('property', 'og:image:alt', title)
  updateMetaTag('property', 'og:url', url)
  updateMetaTag('property', 'og:locale', 'bn_BD')

  updateMetaTag('name', 'twitter:card', 'summary_large_image')
  updateMetaTag('name', 'twitter:title', title)
  updateMetaTag('name', 'twitter:description', description)
  updateMetaTag('name', 'twitter:image', image)

  updateLinkTag('canonical', url)
}

// ========================================
// Skeleton
// ========================================

const ArticleSkeleton = () => (
  <main className='min-h-screen bg-[#FFF]'>
    <div className='max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-8'>
        <div className='lg:col-span-8 space-y-6'>
          <div className='h-4 w-24 bg-black/10 animate-pulse' />

          <div className='space-y-3'>
            <div className='h-10 sm:h-14 bg-black/10 animate-pulse' />
            <div className='h-10 sm:h-14 w-4/5 bg-black/10 animate-pulse' />
          </div>

          <div className='h-4 w-3/4 bg-black/10 animate-pulse' />

          <div className='flex gap-4 py-5 border-y border-black/10'>
            <div className='h-4 w-24 bg-black/10 animate-pulse' />
            <div className='h-4 w-20 bg-black/10 animate-pulse' />
          </div>

          <div className='aspect-[16/9] bg-black/10 animate-pulse' />

          <div className='space-y-4 pt-5'>
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className='h-5 bg-black/10 animate-pulse'
                style={{ width: `${95 - (i % 4) * 10}%` }}
              />
            ))}
          </div>
        </div>

        <aside className='lg:col-span-4 space-y-5'>
          <div className='aspect-[4/3] bg-black/10 animate-pulse' />
          <div className='h-80 bg-black/10 animate-pulse' />
        </aside>
      </div>
    </div>
  </main>
)

// ========================================
// Sidebar Latest News
// ========================================

const LatestNewsSidebar = ({ news }) => (
  <section className='bg-white border border-[#202020]/10 p-4 sm:p-5'>
    <div className='flex items-center justify-between gap-3 pb-3 mb-2 border-b border-[#202020]/15'>
      <h2 className='text-[22px] font-bold text-[#202020]'>সর্বশেষ সংবাদ</h2>

      <Link
        to='/latest'
        className='text-sm font-semibold text-[#34483C] hover:text-[#202020] whitespace-nowrap'
      >
        সব খবর <FiArrowUpRight className='inline' />
      </Link>
    </div>

    {news.length > 0 ? (
      <div className='divide-y divide-[#202020]/10'>
        {news.map((item, index) => (
          <Link
            key={item._id}
            to={`/news/${item.slug}`}
            className='group flex items-center gap-3 py-3 first:pt-2 last:pb-1'
          >
            <span className='text-xl font-bold text-[#34483C]/50 tabular-nums shrink-0'>
              {formatBanglaNumber(index + 1)}
            </span>

            <div className='min-w-0 flex-1'>
              <h3 className='text-base font-semibold leading-6 text-[#202020] line-clamp-3 group-hover:text-[#34483C] transition-colors'>
                {item.title}
              </h3>

              <span className='block text-[13px] text-[#88827A] mt-1'>
                {formatBanglaDate(item.publishedAt || item.createdAt)}
              </span>
            </div>

            {item.image && (
              <img
                src={item.image}
                alt={item.title || ''}
                loading='lazy'
                decoding='async'
                className='w-[76px] h-[62px] object-cover shrink-0 bg-[#E4E1DC]'
              />
            )}
          </Link>
        ))}
      </div>
    ) : (
      <p className='text-base text-[#77736D] py-5'>
        এই মুহূর্তে নতুন কোনো সংবাদ পাওয়া যায়নি।
      </p>
    )}
  </section>
)

// ========================================
// News Detail
// ========================================

const NewsDetail = () => {
  const { slug } = useParams()

  const [news, setNews] = useState(null)
  const [relatedNews, setRelatedNews] = useState([])
  const [latestNews, setLatestNews] = useState([])
  const [loading, setLoading] = useState(true)

  // ======================================
  // Fetch Article + Sidebar
  // ======================================

  useEffect(() => {
    let active = true

    const fetchNews = async () => {
      setLoading(true)
      setNews(null)
      setRelatedNews([])
      setLatestNews([])

      try {
        const response = await newsAPI.getBySlug(slug)
        const newsData = getNewsData(response)

        if (!newsData || !newsData._id) {
          throw new Error('সংবাদ পাওয়া যায়নি')
        }

        if (!active) return

        setNews(newsData)
        updateArticleSEO(newsData)

        // Related news and latest news load independently.
        const [relatedResult, latestResult] = await Promise.allSettled([
          newsAPI.getRelated(newsData._id),
          newsAPI.getAll({
            page: 1,
            limit: 8,
            sort: 'latest'
          })
        ])

        if (!active) return

        if (relatedResult.status === 'fulfilled') {
          const related = getNewsArray(relatedResult.value)

          setRelatedNews(
            related.filter(item => item._id !== newsData._id).slice(0, 6)
          )
        }

        if (latestResult.status === 'fulfilled') {
          const latest = getNewsArray(latestResult.value)

          setLatestNews(
            latest.filter(item => item._id !== newsData._id).slice(0, 5)
          )
        }
      } catch (error) {
        console.error('সংবাদ লোড করতে সমস্যা:', error)

        if (active) {
          setNews(null)
          toast.error('সংবাদটি লোড করা যায়নি। আবার চেষ্টা করুন।')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchNews()

    return () => {
      active = false
    }
  }, [slug])

  // ======================================
  // Share Article
  // ======================================

  const handleShare = async () => {
    if (!news) return

    const shareUrl = `${SITE_URL}/news/${news.slug}`

    const shareData = {
      title: news.title,
      text: news.summary || news.title,
      url: shareUrl
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(shareUrl)
        toast.success('সংবাদের লিংক কপি করা হয়েছে।')
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(shareUrl)
          toast.success('সংবাদের লিংক কপি করা হয়েছে।')
        } catch {
          toast.error('লিংক শেয়ার করা যায়নি।')
        }
      }
    }
  }

  // ======================================
  // Loading
  // ======================================

  if (loading) return <ArticleSkeleton />

  // ======================================
  // Not Found
  // ======================================

  if (!news) {
    return (
      <main className='min-h-[65vh] flex items-center justify-center px-4 bg-[#fff]'>
        <div className='text-center max-w-lg'>
          <p className='text-xs font-bold tracking-[0.2em] text-[#34483C] mb-4'>
            ৪০৪ — সংবাদ পাওয়া যায়নি
          </p>

          <h1 className='text-2xl sm:text-4xl font-bold text-[#202020]'>
            দুঃখিত, সংবাদটি পাওয়া যায়নি।
          </h1>

          <p className='text-sm sm:text-base text-[#77736D] mt-4'>
            সংবাদটি সরিয়ে ফেলা হয়ে থাকতে পারে অথবা লিংকটি ভুল হতে পারে।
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

  const articleDate = formatBanglaDate(news.publishedAt || news.createdAt)

  const category = getCategoryName(news.category)

  return (
    <main className='min-h-screen bg-[#fff] text-[#202020]'>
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
              খবরনামা / {category}
            </span>
          </div>
        </div>
      </div>

      <div className='max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start'>
          {/* ==================================
              Main Article
          ================================== */}

          <article className='min-w-0 lg:col-span-8'>
            {/* Category */}
            <Link
              to={`/category/${news.category}`}
              className='inline-flex items-center gap-2 text-xs font-bold text-[#34483C] border-y border-[#34483C]/30 py-2 mb-5 hover:border-[#34483C] transition-colors'
            >
              {category}
              <FiArrowUpRight />
            </Link>

            {/* Title */}
            <h1 className='text-[29px] leading-[1.4] sm:text-4xl md:text-[42px] lg:text-[46px] xl:text-[50px] lg:leading-[1.25] font-bold tracking-tight'>
              {news.title}
            </h1>

            {/* Summary */}
            {news.summary && (
              <p className='text-[18px] sm:text-[20px] leading-[1.9] text-[#202020]/65 mt-5'>
                {' '}
                {news.summary}
              </p>
            )}

            {/* Article Information */}
            <div className='mt-7 py-4 border-y border-[#202020]/15'>
              <div className='flex flex-wrap items-center gap-x-6 gap-y-3 text-xs sm:text-sm text-[#77736D]'>
                {articleDate && (
                  <span className='inline-flex items-center gap-2'>
                    <FiCalendar className='text-[#34483C]' />
                    {articleDate}
                  </span>
                )}

                <span className='inline-flex items-center gap-2'>
                  <FiClock className='text-[#34483C]' />
                  প্রকাশিত
                </span>

                <span className='inline-flex items-center gap-2'>
                  <FiEye className='text-[#34483C]' />
                  {formatBanglaNumber(news.views)} বার পঠিত
                </span>
              </div>
            </div>

            {/* Featured Image */}
            {news.image && (
              <figure className='mt-7 sm:mt-9'>
                <div className='overflow-hidden bg-[#E4E1DC]'>
                  <img
                    src={news.image}
                    alt={news.title}
                    fetchPriority='high'
                    decoding='async'
                    className='w-full max-h-[620px] object-cover'
                  />
                </div>

                <figcaption className='text-xs text-[#77736D] mt-3 text-right'>
                  ছবি: খবরনামা
                </figcaption>
              </figure>
            )}

            {/* Article Content */}
            <div className='mt-8 sm:mt-10'>
              <div
                className='
      prose prose-lg max-w-none
      prose-headings:text-[#202020]
      prose-headings:font-bold
      prose-headings:leading-snug
      prose-p:text-[#303030]
      prose-p:leading-[2]
      prose-p:text-[18px]
      sm:prose-p:text-[20px]
      prose-a:text-[#34483C]
      prose-a:underline
      prose-strong:text-[#202020]
      prose-blockquote:border-l-[#34483C]
      prose-blockquote:text-[#34483C]
      prose-img:rounded-sm
      prose-li:text-[#303030]
      prose-hr:border-[#202020]/15
      prose-figure:my-8
    '
                dangerouslySetInnerHTML={{
                  __html: news.content || ''
                }}
              />
            </div>

            {/* Tags */}
            {Array.isArray(news.tags) && news.tags.length > 0 && (
              <div className='mt-10 pt-7 border-t border-[#202020]/15'>
                <h3 className='text-xs font-bold text-[#34483C] mb-4'>
                  সম্পর্কিত বিষয়
                </h3>

                <div className='flex flex-wrap gap-2'>
                  {news.tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className='px-3 py-2 bg-white border border-[#202020]/10 text-sm text-[#555] hover:border-[#34483C]/40 transition-colors'
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Share + Footer */}
            <div className='mt-10 py-6 border-y border-[#202020]/15 flex flex-col sm:flex-row items-center justify-between gap-4'>
              <div>
                <p className='text-lg font-bold'>খবরনামা</p>
                <p className='text-xs text-[#77736D] mt-1'>সময়ের সত্য কথন</p>
              </div>

              <button
                type='button'
                onClick={handleShare}
                className='inline-flex items-center gap-2 px-5 py-3 bg-[#34483C] text-white text-sm font-semibold hover:bg-[#202020] transition-colors'
              >
                <FiShare2 />
                সংবাদটি শেয়ার করুন
              </button>
            </div>
          </article>

          {/* ==================================
              Sidebar
          ================================== */}

          <aside className='lg:col-span-4 min-w-0 space-y-6 lg:sticky lg:top-6'>
            {/* Advertisement */}
            <section
              aria-label='বিজ্ঞাপন'
              className='bg-white border border-[#202020]/10 p-3'
            >
              <div className='flex items-center justify-between mb-2'>
                <span className='text-[10px] font-semibold tracking-wider text-[#77736D]'>
                  বিজ্ঞাপন
                </span>

                <span className='text-[10px] text-[#A09A91]'>
                  ADVERTISEMENT
                </span>
              </div>

              <a
                href='https://xisly.net'
                target='_blank'
                rel='noopener noreferrer sponsored'
                aria-label='Visit Xisly'
                className='block overflow-hidden'
              >
                <img
                  src='https://i.imgur.com/LI8Txf7.png'
                  alt='Xisly Web Development Agency'
                  loading='lazy'
                  decoding='async'
                  className='w-full h-auto object-contain hover:scale-[1.02] transition-transform duration-300'
                />
              </a>
            </section>

            {/* Latest News */}
            <LatestNewsSidebar news={latestNews} />
          </aside>
        </div>

        {/* ==================================
            Related News
        ================================== */}

        {relatedNews.length > 0 && (
          <section className='mt-14 sm:mt-20 pt-9 border-t border-[#202020]/20'>
            <div className='flex items-end justify-between gap-4 mb-7'>
              <div>
                <p className='text-xs font-bold text-[#34483C] mb-2'>
                  আরও পড়ুন
                </p>

                <h2 className='text-2xl sm:text-3xl font-bold'>
                  সম্পর্কিত সংবাদ
                </h2>
              </div>

              <Link
                to='/latest'
                className='hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-[#34483C] hover:text-[#202020]'
              >
                সব সংবাদ
                <FiArrowUpRight />
              </Link>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7'>
              {relatedNews.map(item => (
                <NewsCard key={item._id} news={item} variant='default' />
              ))}
            </div>

            <Link
              to='/latest'
              className='sm:hidden flex items-center justify-center gap-2 mt-7 py-3 border border-[#34483C]/30 text-[#34483C] font-semibold text-sm'
            >
              সব সংবাদ দেখুন
              <FiArrowUpRight />
            </Link>
          </section>
        )}
      </div>
    </main>
  )
}

export default NewsDetail
