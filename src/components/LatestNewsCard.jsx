
import { Link } from 'react-router-dom'

const LatestNewsCard = ({ news }) => {
  return (
    <Link
      to={`/news/${news.slug}`}
      className="group flex items-center gap-3 border-b border-[#202020]/10 pb-4 hover:text-[#34483C] transition-colors"
    >
      <div className="w-24 sm:w-28 aspect-[4/3] shrink-0 overflow-hidden bg-[#E4E1DC]">
        <img
          src={news.image}
          alt={news.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      <h3 className="text-sm sm:text-base font-semibold leading-snug line-clamp-3">
        {news.title}
      </h3>
    </Link>
  )
}

export default LatestNewsCard
