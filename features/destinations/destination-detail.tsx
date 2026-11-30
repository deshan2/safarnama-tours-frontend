"use client";

import {useParams} from "next/navigation";
import {useLanguage} from "@/context/language-context";
import {Hero,Shell,useCopy} from "@/features/pages/page-ui";
import {localizedField} from "@/features/pages/page-data";
import {destinationPlaces} from "@/features/destinations/data/countries";
import {DestinationQuickFacts} from "@/features/destinations/sections/destination-quick-facts";
import {DestinationOverview} from "@/features/destinations/sections/destination-overview";
import {DestinationAttractions} from "@/features/destinations/sections/destination-attractions";
import {DestinationPackages} from "@/features/destinations/sections/destination-packages";
import {DestinationItineraryWeather} from "@/features/destinations/sections/destination-itinerary-weather";
import {DestinationTips} from "@/features/destinations/sections/destination-tips";
import {DestinationGallery} from "@/features/destinations/sections/destination-gallery";
import {DestinationEnquiry} from "@/features/destinations/sections/destination-enquiry";
import {DestinationRelated} from "@/features/destinations/sections/destination-related";
import {DestinationReviews} from "@/features/destinations/sections/destination-reviews";

export default function DestinationDetailPage(){
 const {slug}=useParams<{slug:string}>();
 const {language}=useLanguage();
 const t=useCopy();
 const place=destinationPlaces.find(item=>item.slug===slug)??destinationPlaces[0];
 const name=localizedField(place,"name",language);
 const country=localizedField(place,"country",language);
 return <Shell>
  <Hero title={name} subtitle={`${country} · ${localizedField(place,"tag",language)}`} image={place.image} eyebrow="EXPLORE THE WORLD"/>
  <DestinationQuickFacts place={place} language={language} labels={{bestTime:t("bestTime"),currency:t("localCurrency"),language:t("language"),timezone:t("timezone"),flight:t("flight"),visa:t("visaDocs")}}/>
  <DestinationOverview place={place} language={language} labels={{overview:t("overview"),highlights:t("highlights")}}/>
  <DestinationAttractions place={place} language={language} labels={{title:t("attractions"),description:`${t("discover")} ${name}.`}}/>
  <DestinationPackages place={place} labels={{title:t("similar"),description:`${t("popularPackages")} · ${name}`,empty:`${t("noResults")} ${name}`,plan:t("planner")}}/>
  <DestinationItineraryWeather place={place} labels={{itinerary:t("itinerary"),itineraryText:t("tourIntro"),weather:t("temperature"),weatherNote:t("destinationTipText")}}/>
  <DestinationTips place={place} language={language} labels={{title:t("tips"),description:t("destinationTipText"),general:t("destinationTipText"),disclaimer:t("disclaimer")}}/>
  <DestinationGallery place={place} title={t("gallery")}/>
  <DestinationReviews language={language} labels={{title:t("reviews"),description:t("reviewsIntro"),sampleNote:t("reviewSampleNote")}}/>
  <DestinationRelated current={place} all={destinationPlaces} title={t("relatedDestinations")} description={t("relatedDestinationsIntro")}/>
  <DestinationEnquiry place={place} labels={{title:`${t("enquire")} · ${name}`,description:t("contactIntro"),from:t("from"),perPerson:t("perPerson"),fields:[t("name"),t("phone"),t("month"),t("travellers")],send:t("send"),hours:t("hours")}}/>
 </Shell>;
}
