import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Utensils,
  Sparkles,
  ChevronRight,
  Copy,
  Check,
  Share2,
  Clock,
  Info
} from 'lucide-react';
import { OrderItem } from '../types.ts';

interface FoodTimetableSectionProps {
  items: Array<{ name: string; quantity: number }>;
  customerName?: string;
}

interface DayMealPlan {
  day: string;
  breakfast: {
    meal: string;
    description: string;
    matchedIngredients: string[];
  };
  lunch: {
    meal: string;
    description: string;
    matchedIngredients: string[];
  };
  dinner: {
    meal: string;
    description: string;
    matchedIngredients: string[];
  };
  chefTip: string;
}

export const FoodTimetableSection: React.FC<FoodTimetableSectionProps> = ({
  items,
  customerName = 'Valued Customer',
}) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  // Analyze available ingredients from items
  const ingredientsSummary = useMemo(() => {
    const text = items.map((i) => i.name.toLowerCase()).join(' ');
    return {
      hasRice: text.includes('rice'),
      hasBeans: text.includes('beans'),
      hasIndomie: text.includes('indomie') || text.includes('noodle') || text.includes('spaghetti') || text.includes('pasta'),
      hasSpaghetti: text.includes('spaghetti'),
      hasGarri: text.includes('garri'),
      hasYam: text.includes('yam'),
      hasEggs: text.includes('egg'),
      hasBread: text.includes('bread'),
      hasMilk: text.includes('milk'),
      hasOil: text.includes('oil'),
      hasTomato: text.includes('tomato'),
      hasSugar: text.includes('sugar'),
      hasCereal: text.includes('golden morn') || text.includes('cereal') || text.includes('milo'),
    };
  }, [items]);

  // Generate 7-day Nigerian meal schedule based on customer groceries
  const weeklyPlan: DayMealPlan[] = useMemo(() => {
    const { hasRice, hasBeans, hasIndomie, hasSpaghetti, hasGarri, hasYam, hasEggs, hasBread, hasMilk, hasOil, hasTomato } = ingredientsSummary;

    return [
      {
        day: 'Monday',
        breakfast: {
          meal: hasBread ? 'Fresh Bread with Fried Eggs & Warm Beverage' : 'Light Breakfast Noodles',
          description: hasBread ? 'Sliced bread paired with fluffy peppered eggs and hot tea.' : 'Quick morning noodles with poached egg.',
          matchedIngredients: [hasBread ? 'Fresh Bread' : '', hasEggs ? 'Farm Eggs' : '', hasMilk ? 'Peak Milk' : ''].filter(Boolean),
        },
        lunch: {
          meal: hasRice ? 'Classic Jollof Rice with Tomato Stew' : 'Stir-fry Spaghetti & Seasoning',
          description: 'Rich tomato base seasoned with onions and fried in vegetable oil.',
          matchedIngredients: [hasRice ? 'Rice' : hasSpaghetti ? 'Spaghetti' : '', hasTomato ? 'Tomato Paste' : '', hasOil ? 'Cooking Oil' : ''].filter(Boolean),
        },
        dinner: {
          meal: hasIndomie ? 'Indomie Instant Noodles with Boiled Eggs' : 'Light Garri Soaking with Groundnuts',
          description: 'Comforting evening noodle dish garnished with fresh diced peppers.',
          matchedIngredients: [hasIndomie ? 'Indomie' : '', hasEggs ? 'Farm Eggs' : ''].filter(Boolean),
        },
        chefTip: 'Boil eggs ahead of time on Monday evening to save prep time during Tuesday morning rush.',
      },
      {
        day: 'Tuesday',
        breakfast: {
          meal: hasMilk ? 'Creamy Golden Morn Cereal & Milk' : 'Warm Tea & Toasted Bread',
          description: 'Wholesome whole-grain cereal bowl enriched with creamy evaporated milk.',
          matchedIngredients: [hasMilk ? 'Peak Milk' : '', 'Cereal / Grains'].filter(Boolean),
        },
        lunch: {
          meal: hasBeans ? 'Honey Brown Beans Porridge' : 'White Rice & Rich Tomato Sauce',
          description: 'Slow-cooked soft beans porridge stewed in fragrant pure palm oil.',
          matchedIngredients: [hasBeans ? 'Brown Beans' : '', hasOil ? 'Palm Oil' : ''].filter(Boolean),
        },
        dinner: {
          meal: hasSpaghetti ? 'Golden Penny Spaghetti in Savory Tomato Sauce' : 'Quick Noodle Bowl',
          description: 'Al dente spaghetti tossed in peppered tomato sauce.',
          matchedIngredients: [hasSpaghetti ? 'Spaghetti' : 'Pasta', hasTomato ? 'Tomato Paste' : ''].filter(Boolean),
        },
        chefTip: 'Cook beans in larger quantities; refrigerate half for Thursday lunch beans and rice.',
      },
      {
        day: 'Wednesday',
        breakfast: {
          meal: hasEggs ? 'Scrambled Eggs with Warm Bread / Beverage' : 'Morning Noodles with Veggies',
          description: 'Lightly seasoned scrambled eggs with toast.',
          matchedIngredients: [hasEggs ? 'Farm Eggs' : '', hasBread ? 'Fresh Bread' : ''].filter(Boolean),
        },
        lunch: {
          meal: hasGarri ? 'Ijebu Garri Eba with Traditional Soup' : 'Fried Rice with Diced Veggies',
          description: 'Smooth, elastic eba prepared with hot boiling water.',
          matchedIngredients: [hasGarri ? 'Ijebu Garri' : 'Staple Grain'].filter(Boolean),
        },
        dinner: {
          meal: hasYam ? 'Fried Yam (Dundun) with Peppered Egg Sauce' : 'Light Garri Drinking with Milk & Ice',
          description: 'Golden-fried crispy yam batons served with spicy tomato egg sauce.',
          matchedIngredients: [hasYam ? 'Oyo White Yam' : '', hasEggs ? 'Farm Eggs' : '', hasOil ? 'Vegetable Oil' : ''].filter(Boolean),
        },
        chefTip: 'Soak yam sticks in light salted water for 5 minutes before frying for extra crispness.',
      },
      {
        day: 'Thursday',
        breakfast: {
          meal: hasIndomie ? 'Stir-fried Noodles with Diced Peppers & Egg' : 'Bread & Egg Sandwich',
          description: 'Fast, energizing mid-week morning boost.',
          matchedIngredients: [hasIndomie ? 'Indomie' : '', hasEggs ? 'Farm Eggs' : ''].filter(Boolean),
        },
        lunch: {
          meal: hasRice && hasBeans ? 'Rice & Beans Combo with Fried Pepper Stew' : 'Jollof Rice Stew',
          description: 'Classic open-market favorite cooked soft and layered with savory palm oil gravy.',
          matchedIngredients: [hasRice ? 'Rice' : '', hasBeans ? 'Brown Beans' : '', hasOil ? 'Cooking Oil' : ''].filter(Boolean),
        },
        dinner: {
          meal: hasGarri ? 'Drinking Garri (Ijebu) with Chilled Water & Sugar' : 'Light Tomato Spaghetti',
          description: 'Crisp, sour Ijebu garri soaked in chilled water with crunchy groundnuts.',
          matchedIngredients: [hasGarri ? 'Ijebu Garri' : '', hasMilk ? 'Peak Milk' : ''].filter(Boolean),
        },
        chefTip: 'Ijebu garri gives the signature refreshing sour taste when soaked in cold water.',
      },
      {
        day: 'Friday',
        breakfast: {
          meal: hasBread ? 'French Toast or Fried Egg Toast' : 'Golden Morn Cereal Bowl',
          description: 'Bread slices dipped in seasoned whisked eggs and seared in oil.',
          matchedIngredients: [hasBread ? 'Fresh Bread' : '', hasEggs ? 'Farm Eggs' : '', hasMilk ? 'Peak Milk' : ''].filter(Boolean),
        },
        lunch: {
          meal: hasSpaghetti ? 'Jollof Spaghetti with Tomato Paste & Spices' : 'Fried Rice Bowl',
          description: 'One-pot jollof spaghetti steeped in rich savory stock.',
          matchedIngredients: [hasSpaghetti ? 'Spaghetti' : 'Pasta', hasTomato ? 'Tomato Paste' : ''].filter(Boolean),
        },
        dinner: {
          meal: hasYam ? 'Boiled White Yam with Red Palm Oil Gravy' : 'Indomie Evening Stir-fry',
          description: 'Tender steamed yam slabs with traditional palm oil dip.',
          matchedIngredients: [hasYam ? 'Oyo White Yam' : '', hasOil ? 'Pure Palm Oil' : ''].filter(Boolean),
        },
        chefTip: 'Sprinkle a pinch of dry ground chili and crayfish into the palm oil for authentic depth.',
      },
      {
        day: 'Saturday',
        breakfast: {
          meal: hasBeans ? 'Akara / Bean Cakes or Boiled Beans' : 'Fried Eggs & Toast',
          description: 'Traditional weekend breakfast paired with hot custard or bread.',
          matchedIngredients: [hasBeans ? 'Brown Beans' : '', hasBread ? 'Fresh Bread' : ''].filter(Boolean),
        },
        lunch: {
          meal: hasRice ? 'Weekend Party Smoky Jollof Rice' : 'Pounded Yam or Eba',
          description: 'Deep-flavored weekend party jollof with bay leaves and fried plantain.',
          matchedIngredients: [hasRice ? 'Rice' : '', hasTomato ? 'Tomato Paste' : '', hasOil ? 'Vegetable Oil' : ''].filter(Boolean),
        },
        dinner: {
          meal: 'Light Comfort Supper: Indomie or Soaked Garri',
          description: 'Easy weekend night meal requiring minimal kitchen cleanup.',
          matchedIngredients: [hasIndomie ? 'Indomie' : 'Staples'].filter(Boolean),
        },
        chefTip: 'Let the jollof rice cook covered with foil on low heat for the signature smoky party aroma.',
      },
      {
        day: 'Sunday',
        breakfast: {
          meal: hasYam && hasEggs ? 'Boiled White Yam with Rich Egg-Tomato Stew' : 'Family Bread & Milk Tea',
          description: 'Wholesome Sunday morning breakfast before church or family activities.',
          matchedIngredients: [hasYam ? 'White Yam' : '', hasEggs ? 'Farm Eggs' : '', hasTomato ? 'Tomato Paste' : ''].filter(Boolean),
        },
        lunch: {
          meal: hasRice ? 'Sunday White Rice with Red Pepper Stew' : 'Rich Beans & Yam Pottage',
          description: 'Classic Sunday meal: fluffy parboiled white rice topped with aromatic fried stew.',
          matchedIngredients: [hasRice ? 'Rice' : '', hasTomato ? 'Tomato Paste' : '', hasOil ? 'Cooking Oil' : ''].filter(Boolean),
        },
        dinner: {
          meal: 'Light Family Evening Meal',
          description: 'Noodles, beverage, or light toast to prepare for the upcoming work week.',
          matchedIngredients: [hasIndomie ? 'Indomie' : 'Pantry Essentials'].filter(Boolean),
        },
        chefTip: 'Store any remaining cooked stew in an airtight container for quick mid-week meal toppings.',
      },
    ];
  }, [ingredientsSummary]);

  const activeDay = weeklyPlan[selectedDayIndex] || weeklyPlan[0];

  const handleCopyTimetable = () => {
    const formatted = weeklyPlan
      .map(
        (d) =>
          `*${d.day.toUpperCase()}*\n• Breakfast: ${d.breakfast.meal}\n• Lunch: ${d.lunch.meal}\n• Dinner: ${d.dinner.meal}\n💡 Chef Tip: ${d.chefTip}`
      )
      .join('\n\n');

    const fullText = `🍲 *QuickCart Weekly Food Timetable for ${customerName}*\n(Based on your open-market grocery order)\n\n${formatted}\n\n_Planned via QuickCart Ibadan_`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const generateWhatsAppShareUrl = () => {
    const formatted = weeklyPlan
      .map(
        (d) =>
          `*${d.day.toUpperCase()}*\n• Breakfast: ${d.breakfast.meal}\n• Lunch: ${d.lunch.meal}\n• Dinner: ${d.dinner.meal}`
      )
      .join('\n\n');

    const msg = encodeURIComponent(
      `🍲 *My QuickCart Weekly Food Timetable*\n(Customized from my grocery order in Ibadan)\n\n${formatted}\n\n_Generated via QuickCart Moniya & Bodija Markets_`
    );
    return `https://wa.me/?text=${msg}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-black">
              Kitchen Meal Planner
            </span>
            <span className="text-zinc-300">·</span>
            <span className="text-xs text-zinc-500 font-medium">7-Day Nigerian Schedule</span>
          </div>
          <h3 className="font-extrabold text-base sm:text-lg text-black tracking-tight mt-1 flex items-center gap-2">
            <Utensils className="w-4 h-4 text-black" />
            <span>Recommended Weekly Food Timetable</span>
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Crafted specifically around your purchased ingredients ({items.length} grocery {items.length === 1 ? 'item' : 'items'}).
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleCopyTimetable}
            className="px-3 py-1.5 rounded-xl border border-zinc-300 hover:bg-zinc-100 text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            title="Copy entire 7-day schedule to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-black" /> : <Copy className="w-3.5 h-3.5 text-zinc-500" />}
            <span>{copied ? 'Copied Schedule' : 'Copy Schedule'}</span>
          </button>

          <a
            href={generateWhatsAppShareUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-xs"
            title="Share on WhatsApp"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </a>
        </div>
      </div>

      {/* Day Selector Segmented Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 p-1 bg-zinc-100 rounded-xl">
        {weeklyPlan.map((plan, idx) => {
          const isSelected = selectedDayIndex === idx;
          return (
            <button
              key={plan.day}
              type="button"
              onClick={() => setSelectedDayIndex(idx)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-black text-white shadow-xs'
                  : 'text-zinc-600 hover:text-black hover:bg-zinc-200/60'
              }`}
            >
              <span>{plan.day}</span>
            </button>
          );
        })}
      </div>

      {/* Day Schedule Card */}
      <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-black" />
            <h4 className="font-extrabold text-sm text-black">{activeDay.day} Meal Breakdown</h4>
          </div>
          <span className="text-[11px] text-zinc-500 font-medium">3 Balanced Meals</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Breakfast */}
          <div className="bg-white rounded-xl border border-zinc-200 p-3.5 space-y-2 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-black uppercase tracking-wider">Breakfast</span>
                <span className="text-zinc-400 font-medium">7:00 – 9:00 AM</span>
              </div>
              <h5 className="font-bold text-zinc-900 text-xs sm:text-sm mt-1 leading-snug">
                {activeDay.breakfast.meal}
              </h5>
              <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
                {activeDay.breakfast.description}
              </p>
            </div>

            {activeDay.breakfast.matchedIngredients.length > 0 && (
              <div className="pt-2 border-t border-zinc-100 text-[10px] text-zinc-600 font-medium">
                <span className="text-zinc-400">Uses your: </span>
                <span className="text-black font-semibold">
                  {activeDay.breakfast.matchedIngredients.join(', ')}
                </span>
              </div>
            )}
          </div>

          {/* Lunch */}
          <div className="bg-white rounded-xl border border-zinc-200 p-3.5 space-y-2 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-black uppercase tracking-wider">Lunch</span>
                <span className="text-zinc-400 font-medium">1:00 – 2:30 PM</span>
              </div>
              <h5 className="font-bold text-zinc-900 text-xs sm:text-sm mt-1 leading-snug">
                {activeDay.lunch.meal}
              </h5>
              <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
                {activeDay.lunch.description}
              </p>
            </div>

            {activeDay.lunch.matchedIngredients.length > 0 && (
              <div className="pt-2 border-t border-zinc-100 text-[10px] text-zinc-600 font-medium">
                <span className="text-zinc-400">Uses your: </span>
                <span className="text-black font-semibold">
                  {activeDay.lunch.matchedIngredients.join(', ')}
                </span>
              </div>
            )}
          </div>

          {/* Dinner */}
          <div className="bg-white rounded-xl border border-zinc-200 p-3.5 space-y-2 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-black uppercase tracking-wider">Dinner</span>
                <span className="text-zinc-400 font-medium">7:00 – 8:30 PM</span>
              </div>
              <h5 className="font-bold text-zinc-900 text-xs sm:text-sm mt-1 leading-snug">
                {activeDay.dinner.meal}
              </h5>
              <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
                {activeDay.dinner.description}
              </p>
            </div>

            {activeDay.dinner.matchedIngredients.length > 0 && (
              <div className="pt-2 border-t border-zinc-100 text-[10px] text-zinc-600 font-medium">
                <span className="text-zinc-400">Uses your: </span>
                <span className="text-black font-semibold">
                  {activeDay.dinner.matchedIngredients.join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Kitchen Tip */}
        <div className="p-3 rounded-xl bg-white border border-zinc-200 text-xs text-zinc-900 flex items-start gap-2">
          <Info className="w-4 h-4 text-zinc-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-black">Market Kitchen Tip: </strong>
            <span className="text-zinc-600">{activeDay.chefTip}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
