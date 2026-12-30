import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Destination } from '../../types';
import { formatRupiah } from '../../lib/format';
import { SafeImage } from '../common/SafeImage';

interface DestinationCardProps {
  destination: Destination;
}

export function DestinationCard({ destination }: DestinationCardProps) {
  return (
    <article className="group bg-white rounded-2xl border border-[#E2DDD0] overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md">
      <Link to={`/destinasi/${destination.slug}`} className="block aspect-[4/3] overflow-hidden bg-[#F7F3EA]">
        <SafeImage
          src={destination.imageUrl}
          alt={destination.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-5 sm:p-6 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#525E52] tabular-nums">
          <span className="font-medium text-[#244B35]">{destination.category}</span>
          <span aria-hidden="true">·</span>
          <span>{formatRupiah(destination.ticketPrice)}</span>
          <span aria-hidden="true">·</span>
          <span>{destination.operatingHours}</span>
        </div>

        <h3 className="mt-2.5 text-xl font-semibold text-[#202820] leading-snug">
          <Link
            to={`/destinasi/${destination.slug}`}
            className="hover:text-[#244B35] transition-colors"
          >
            {destination.name}
          </Link>
        </h3>

        <p className="mt-2 text-sm text-[#525E52] leading-relaxed line-clamp-2 flex-1">
          {destination.shortDescription}
        </p>

        <div className="mt-5 pt-4 border-t border-[#E2DDD0]/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 text-xs text-[#525E52] min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#244B35]" />
            <span className="truncate">{destination.location}</span>
          </div>

          <Link
            to={`/destinasi/${destination.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#244B35] hover:text-[#193626] whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Lihat Detail</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
