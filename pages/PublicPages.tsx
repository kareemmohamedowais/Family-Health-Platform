import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { useAuth } from '../App';
import { UserRole, Article, Doctor } from '../types';
import { ChatMessage } from '../types';
import { getChatbotResponseStream } from '../services/geminiService';
import { BotIcon, SendIcon, DoctorIcon, SparklesIcon, ArticleIcon, CalendarIcon, ChartBarIcon, VideoCameraIcon, ShieldCheckIcon, CloseIcon } from '../components/Icons';

// --- MOCK DATA ---
const mockArticles: Article[] = [
    {
        id: '1',
        title: 'أهمية شرب الماء: كيف تحافظ على ترطيب جسمك؟',
        excerpt: 'الماء ضروري للحياة، ويشكل حوالي 60% من وزن الجسم. اكتشف لماذا يعتبر الترطيب الكافي أمرًا حيويًا لصحتك العامة.',
        content: `
الماء ضروري للحياة، ويشكل حوالي 60% من وزن الجسم. يلعب دورًا رئيسيًا في كل وظيفة جسدية تقريبًا، من تنظيم درجة حرارة الجسم إلى الحفاظ على صحة المفاصل.

**لماذا الترطيب مهم؟**
1.  **تحسين وظائف الدماغ:** حتى الجفاف الطفيف يمكن أن يضعف التركيز والذاكرة والمزاج.
2.  **زيادة مستويات الطاقة:** يساعد الماء على نقل الأكسجين والمواد المغذية إلى خلاياك، مما يمنحك المزيد من الطاقة.
3.  **دعم الهضم:** يساعد شرب كمية كافية من الماء على منع الإمساك وتعزيز صحة الجهاز الهضمي.
4.  **صحة البشرة:** يمكن أن يساعد الترطيب الكافي في الحفاظ على بشرتك تبدو صحية ونضرة.

**كم تحتاج من الماء؟**
تختلف الاحتياجات الفردية، ولكن التوصية الشائعة هي شرب حوالي 8 أكواب (2 لتر) من الماء يوميًا. قد تحتاج إلى المزيد إذا كنت تمارس الرياضة أو تعيش في مناخ حار.
        `,
        imageUrl: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?q=80&w=2070&auto=format&fit=crop',
        author: 'د. ليلى أحمد',
        publishedDate: '2024-07-15',
    },
    {
        id: '2',
        title: 'التغذية السليمة: 5 نصائح لنظام غذائي متوازن',
        excerpt: 'النظام الغذائي المتوازن هو مفتاح الحفاظ على صحة جيدة. إليك خمس نصائح بسيطة يمكنك اتباعها لتحسين عاداتك الغذائية.',
        content: `
النظام الغذائي المتوازن هو حجر الزاوية لصحة جيدة. فهو يزود جسمك بالعناصر الغذائية التي يحتاجها ليعمل بشكل صحيح. إليك خمس نصائح عملية:

1.  **تناول مجموعة متنوعة من الأطعمة:** استهدف تضمين الفواكه والخضروات والبروتينات الخالية من الدهون والحبوب الكاملة في وجباتك.
2.  **تحكم في حجم الحصص:** انتبه إلى حجم الحصص لتجنب الإفراط في تناول الطعام.
3.  **قلل من الأطعمة المصنعة:** غالبًا ما تكون هذه الأطعمة غنية بالسكر والملح والدهون غير الصحية.
4.  **اختر الدهون الصحية:** قم بتضمين مصادر الدهون غير المشبعة مثل الأفوكادو والمكسرات وزيت الزيتون.
5.  **حافظ على رطوبتك:** اشرب الكثير من الماء طوال اليوم.
        `,
        imageUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=2070&auto=format&fit=crop',
        author: 'أ. سارة إبراهيم',
        publishedDate: '2024-07-12',
    },
    {
        id: '3',
        title: 'فوائد التمارين الرياضية المنتظمة للصحة النفسية',
        excerpt: 'النشاط البدني لا يقوي جسمك فحسب، بل يلعب أيضًا دورًا حاسمًا في تعزيز الصحة العقلية وتقليل التوتر.',
        content: `
النشاط البدني المنتظم هو أحد أهم الأشياء التي يمكنك القيام بها من أجل صحتك العقلية.

**كيف تساعد التمارين الرياضية؟**
- **إفراز الإندورفين:** تحفز التمارين الرياضية إفراز الإندورفين، وهي مواد كيميائية في الدماغ تعمل كمسكنات طبيعية للألم ومحفزات للمزاج.
- **تقليل التوتر:** يمكن أن يساعد النشاط البدني في تقليل مستويات هرمونات التوتر في الجسم، مثل الكورتيزول.
- **تحسين النوم:** يمكن أن تساعدك التمارين الرياضية على النوم بشكل أسرع وأعمق.
- **زيادة الثقة بالنفس:** يمكن أن يساعدك تحقيق أهداف اللياقة البدنية على الشعور بالتحسن تجاه نفسك.

حاول أن تمارس ما لا يقل عن 30 دقيقة من التمارين المعتدلة في معظم أيام الأسبوع.
        `,
        imageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop',
        author: 'د. خالد عبدالله',
        publishedDate: '2024-07-08',
    },
];

const mockDoctorsList: Doctor[] = [
    { id: 'd1', name: 'د. علياء حسين', specialty: 'طب الأطفال', avatar: 'https://i.pravatar.cc/150?u=d1', bio: 'خبيرة في صحة الأطفال بخبرة تزيد عن 15 عامًا في رعاية الأطفال حديثي الولادة والمراهقين. ملتزمة بتقديم أفضل رعاية صحية ونفسية للأطفال.', experience: 15, rating: 4.9, reviews: 120, availability: [ { day: 'الأحد', slots: ['10:00 ص', '11:00 ص', '01:00 م'] }, { day: 'الثلاثاء', slots: ['09:00 ص', '10:30 ص', '12:00 م'] }, ] },
    { id: 'd2', name: 'د. محمد صالح', specialty: 'أمراض القلب', avatar: 'https://i.pravatar.cc/150?u=d2', bio: 'متخصص في أمراض القلب والأوعية الدموية، حاصل على زمالة في قسطرة القلب.', experience: 20, rating: 4.8, reviews: 250, availability: [ { day: 'الاثنين', slots: ['02:00 م', '03:00 م', '04:00 م'] }, { day: 'الخميس', slots: ['11:00 ص', '12:00 م'] }, ] },
    { id: 'd3', name: 'د. فاطمة الزهراء', specialty: 'الأمراض الجلدية', avatar: 'https://i.pravatar.cc/150?u=d3', bio: 'متخصصة في تشخيص وعلاج الأمراض الجلدية والتجميل بالليزر.', experience: 12, rating: 4.9, reviews: 180, availability: [ { day: 'الأربعاء', slots: ['10:00 ص', '11:30 ص', '01:30 م'] }, { day: 'السبت', slots: ['03:00 م', '04:00 م'] }, ] },
    { id: 'd4', name: 'د. يوسف الأحمد', specialty: 'طب العيون', avatar: 'https://i.pravatar.cc/150?u=d4', bio: 'استشاري طب وجراحة العيون، متخصص في عمليات تصحيح الإبصار بالليزك.', experience: 18, rating: 4.7, reviews: 95, availability: [ { day: 'الأحد', slots: ['04:00 م', '05:00 م'] }, { day: 'الثلاثاء', slots: ['02:00 م', '03:00 م'] }, ] },
    { id: 'd5', name: 'د. نورة القحطاني', specialty: 'الطب النفسي', avatar: 'https://i.pravatar.cc/150?u=d5', bio: 'خبيرة في تقديم الدعم النفسي وعلاج الاضطرابات النفسية المختلفة.', experience: 10, rating: 5.0, reviews: 210, availability: [ { day: 'الاثنين', slots: ['10:00 ص', '11:00 ص'] }, { day: 'الأربعاء', slots: ['09:00 ص', '10:30 ص', '12:00 م'] }, ] },
    { id: 'd6', name: 'د. أحمد المنصور', specialty: 'جراحة العظام', avatar: 'https://i.pravatar.cc/150?u=d6', bio: 'متخصص في الإصابات الرياضية وجراحة استبدال المفاصل.', experience: 22, rating: 4.8, reviews: 150, availability: [ { day: 'الخميس', slots: ['09:00 ص', '10:00 ص'] }, { day: 'السبت', slots: ['11:00 ص', '12:00 م'] }, ] },
];


const faqs = [
    {
        question: "كيف يمكنني حجز موعد؟",
        answer: "يمكنك بسهولة البحث عن طبيب حسب التخصص أو الموقع، ثم اختيار الوقت المناسب من جدول المواعيد المتاح للطبيب والضغط على زر الحجز."
    },
    {
        question: "هل بياناتي الشخصية والصحية آمنة؟",
        answer: "نعم، نحن نأخذ خصوصية وأمان بياناتك على محمل الجد. نستخدم أحدث تقنيات التشفير لحماية جميع معلوماتك الشخصية والصحية."
    },
    {
        question: "ما هي أدوات الذكاء الاصطناعي التي تقدمونها؟",
        answer: "نقدم أدوات مبتكرة مثل تحليل الصور الطبية (مثل الطفح الجلدي) وخدمة استخراج النصوص من التقارير الطبية لتسهيل فهمها."
    },
    {
        question: "هل يمكنني إلغاء أو إعادة جدولة موعدي؟",
        answer: "نعم، يمكنك إلغاء أو طلب إعادة جدولة موعدك من خلال لوحة التحكم الخاصة بك. يرجى مراجعة سياسة الإلغاء الخاصة بكل طبيب."
    }
];

const FAQItem: React.FC<{ faq: { question: string; answer: string }; isOpen: boolean; onClick: () => void }> = ({ faq, isOpen, onClick }) => {
    return (
        <div className="border-b border-gray-200">
            <button
                onClick={onClick}
                className="w-full text-right flex justify-between items-center py-4 focus:outline-none"
                aria-expanded={isOpen}
            >
                <span className="text-lg font-semibold text-gray-800">{faq.question}</span>
                <span className="text-xl text-primary">{isOpen ? '−' : '+'}</span>
            </button>
            <div className={`overflow-hidden transition-max-height duration-700 ease-in-out ${isOpen ? 'max-h-96' : 'max-h-0'}`}>
                <p className="pt-2 pb-4 text-gray-600">{faq.answer}</p>
            </div>
        </div>
    );
};

const FAQAccordion: React.FC = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const handleClick = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div className="w-full max-w-3xl mx-auto">
            {faqs.map((faq, index) => (
                <FAQItem
                    key={index}
                    faq={faq}
                    isOpen={openIndex === index}
                    onClick={() => handleClick(index)}
                />
            ))}
        </div>
    );
};


// --- Pages ---

export const HomePage: React.FC = () => (
    <div className="bg-white text-gray-800">
        {/* Hero Section */}
        <section className="relative text-white text-center py-24 px-4 bg-cyan-600">
             <div 
                className="absolute inset-0 bg-cover bg-center" 
                style={{backgroundImage: "url('https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=2070&auto=format&fit=crop')", opacity: '0.1'}}
            ></div>
            <div className="absolute inset-0 bg-primary opacity-80"></div>
            <div className="relative z-10">
                <h1 className="text-5xl md:text-6xl font-extrabold mb-4 leading-tight">رعايتك الصحية تبدأ من هنا</h1>
                <p className="text-xl mb-8 max-w-2xl mx-auto">منصة وداد توفر لك الوصول الفوري لأفضل الأطباء وأدوات الذكاء الاصطناعي المبتكرة لصحة أفضل.</p>
                <Link to="/doctors" className="bg-secondary hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-full text-lg transition-transform transform hover:scale-105 inline-block">
                    ابحث عن طبيب
                </Link>
            </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-gray-50">
            <div className="container mx-auto px-6 text-center">
                <h2 className="text-4xl font-bold mb-4">لماذا تختار منصة وداد؟</h2>
                <p className="text-gray-600 mb-12 max-w-2xl mx-auto">نقدم لك تجربة رعاية صحية متكاملة ومبتكرة تجمع بين الخبرة البشرية والذكاء الاصطناعي.</p>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div className="bg-white p-8 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                        <DoctorIcon className="w-16 h-16 mx-auto text-primary mb-4" />
                        <h3 className="text-xl font-bold mb-2">أفضل الأطباء</h3>
                        <p className="text-gray-600">ابحث واحجز مع نخبة من الأطباء في مختلف التخصصات بكل سهولة.</p>
                    </div>
                    <div className="bg-white p-8 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                        <SparklesIcon className="w-16 h-16 mx-auto text-primary mb-4" />
                        <h3 className="text-xl font-bold mb-2">تشخيص بالذكاء الاصطناعي</h3>
                        <p className="text-gray-600">استخدم أدواتنا المتقدمة لتحليل الصور الطبية واستخراج النصوص من التقارير.</p>
                    </div>
                    <div className="bg-white p-8 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                        <ArticleIcon className="w-16 h-16 mx-auto text-primary mb-4" />
                        <h3 className="text-xl font-bold mb-2">مقالات صحية موثوقة</h3>
                        <p className="text-gray-600">اطلع على مكتبتنا الغنية بالمقالات والنصائح الصحية التي كتبها خبراء.</p>
                    </div>
                    <div className="bg-white p-8 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                        <CalendarIcon className="w-16 h-16 mx-auto text-primary mb-4" />
                        <h3 className="text-xl font-bold mb-2">إدارة مواعيدك</h3>
                        <p className="text-gray-600">نظّم مواعيدك الطبية، واحصل على تذكيرات، وادفع عبر الإنترنت بسهولة.</p>
                    </div>
                </div>
            </div>
        </section>

        {/* Stats Section */}
        <section id="stats" className="py-20 bg-primary text-white">
            <div className="container mx-auto px-6">
                <div className="grid md:grid-cols-3 gap-8 text-center">
                    <div className="p-4">
                        <ChartBarIcon className="w-16 h-16 mx-auto mb-4" />
                        <h3 className="text-5xl font-bold">10,000+</h3>
                        <p className="text-xl mt-2">مستخدم سعيد</p>
                    </div>
                    <div className="p-4">
                        <DoctorIcon className="w-16 h-16 mx-auto mb-4" />
                        <h3 className="text-5xl font-bold">200+</h3>
                        <p className="text-xl mt-2">طبيب وخبير</p>
                    </div>
                    <div className="p-4">
                        <CalendarIcon className="w-16 h-16 mx-auto mb-4" />
                        <h3 className="text-5xl font-bold">50,000+</h3>
                        <p className="text-xl mt-2">موعد ناجح</p>
                    </div>
                </div>
            </div>
        </section>

        {/* Video Section Placeholder */}
        <section id="videos" className="py-20 bg-gray-50">
            <div className="container mx-auto px-6 text-center">
                <h2 className="text-4xl font-bold mb-4">نصائح صحية بالفيديو</h2>
                <p className="text-gray-600 mb-12 max-w-2xl mx-auto">شاهد فيديوهات قصيرة ومفيدة من خبرائنا لتعزيز صحتك.</p>
                <div className="grid md:grid-cols-3 gap-8">
                    {/* Placeholder items */}
                    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                        <div className="bg-gray-300 h-48 flex items-center justify-center">
                            <VideoCameraIcon className="w-16 h-16 text-gray-500" />
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold">أهمية التغذية السليمة</h3>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                        <div className="bg-gray-300 h-48 flex items-center justify-center">
                            <VideoCameraIcon className="w-16 h-16 text-gray-500" />
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold">تمارين رياضية للمبتدئين</h3>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                        <div className="bg-gray-300 h-48 flex items-center justify-center">
                            <VideoCameraIcon className="w-16 h-16 text-gray-500" />
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold">كيفية التعامل مع التوتر</h3>
                        </div>
                    </div>
                </div>
            </div>
        </section>


        {/* Testimonials Section */}
        <section id="testimonials" className="py-20">
            <div className="container mx-auto px-6 text-center">
                <h2 className="text-4xl font-bold mb-12">آراء عملائنا</h2>
                <div className="grid md:grid-cols-3 gap-12">
                    <div className="bg-gray-50 p-8 rounded-xl shadow-md">
                        <img src="https://i.pravatar.cc/100?u=user1" alt="User 1" className="w-24 h-24 rounded-full mx-auto -mt-20 border-4 border-white shadow-lg" />
                        <p className="text-gray-600 my-6">"منصة رائعة! سهلت عليّ إيجاد الطبيب المناسب وحجز موعد في دقائق. شكرًا وداد."</p>
                        <h4 className="font-bold text-lg">أحمد محمود</h4>
                        <p className="text-gray-500 text-sm">مستخدم</p>
                    </div>
                    <div className="bg-gray-50 p-8 rounded-xl shadow-md">
                        <img src="https://i.pravatar.cc/100?u=user2" alt="User 2" className="w-24 h-24 rounded-full mx-auto -mt-20 border-4 border-white shadow-lg" />
                        <p className="text-gray-600 my-6">"أداة تشخيص الصور بالذكاء الاصطناعي كانت مفيدة جدًا وقدمت لي راحة البال حتى زيارة الطبيب."</p>
                        <h4 className="font-bold text-lg">فاطمة علي</h4>
                        <p className="text-gray-500 text-sm">مستخدمة</p>
                    </div>
                     <div className="bg-gray-50 p-8 rounded-xl shadow-md">
                        <img src="https://i.pravatar.cc/100?u=user3" alt="User 3" className="w-24 h-24 rounded-full mx-auto -mt-20 border-4 border-white shadow-lg" />
                        <p className="text-gray-600 my-6">"أحب المحتوى الطبي والمقالات، معلومات قيمة وموثوقة تساعدني في الحفاظ على صحتي."</p>
                        <h4 className="font-bold text-lg">سارة خالد</h4>
                        <p className="text-gray-500 text-sm">مستخدمة</p>
                    </div>
                </div>
            </div>
        </section>
        
        {/* Pricing/Plans Section */}
        <section id="plans" className="py-20 bg-gray-50">
            <div className="container mx-auto px-6 text-center">
                <h2 className="text-4xl font-bold mb-4">خطط اشتراك مرنة</h2>
                <p className="text-gray-600 mb-12 max-w-2xl mx-auto">اختر الخطة التي تناسب احتياجاتك الصحية أنت وعائلتك.</p>
                <div className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {/* Plan 1 */}
                    <div className="border bg-white border-gray-200 rounded-lg p-8 flex flex-col">
                        <h3 className="text-2xl font-bold mb-2">الخطة الأساسية</h3>
                        <p className="text-gray-500 mb-6">للأفراد</p>
                        <p className="text-4xl font-extrabold mb-6">مجاناً</p>
                        <ul className="space-y-4 text-right mb-8 flex-grow">
                            <li className="flex items-center"><ShieldCheckIcon className="w-5 h-5 text-green-500 ml-2"/> البحث عن الأطباء وحجز المواعيد</li>
                            <li className="flex items-center"><ShieldCheckIcon className="w-5 h-5 text-green-500 ml-2"/> الوصول للمقالات الصحية</li>
                        </ul>
                        <Link to="/register" className="w-full bg-gray-200 text-gray-800 font-bold py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors">
                            ابدأ الآن
                        </Link>
                    </div>
                    {/* Plan 2 - Featured */}
                    <div className="border-2 bg-white border-primary rounded-lg p-8 flex flex-col relative shadow-2xl transform scale-105">
                        <span className="absolute top-0 right-0 -mt-3 mr-6 bg-primary text-white text-sm font-bold px-3 py-1 rounded-full">الأكثر شيوعاً</span>
                        <h3 className="text-2xl font-bold mb-2">الخطة المميزة</h3>
                        <p className="text-gray-500 mb-6">للمتابعة الصحية المستمرة</p>
                        <p className="text-4xl font-extrabold mb-6">$15 <span className="text-base font-normal text-gray-500">/شهرياً</span></p>
                         <ul className="space-y-4 text-right mb-8 flex-grow">
                            <li className="flex items-center"><ShieldCheckIcon className="w-5 h-5 text-green-500 ml-2"/> كل مزايا الخطة الأساسية</li>
                            <li className="flex items-center"><ShieldCheckIcon className="w-5 h-5 text-green-500 ml-2"/> استخدام أدوات الذكاء الاصطناعي</li>
                            <li className="flex items-center"><ShieldCheckIcon className="w-5 h-5 text-green-500 ml-2"/> استشارات نصية غير محدودة</li>
                            <li className="flex items-center"><ShieldCheckIcon className="w-5 h-5 text-green-500 ml-2"/> خصم 10% على الكشوفات</li>
                        </ul>
                        <Link to="/register" className="w-full bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-dark transition-colors">
                            اختر الخطة
                        </Link>
                    </div>
                    {/* Plan 3 */}
                    <div className="border bg-white border-gray-200 rounded-lg p-8 flex flex-col">
                        <h3 className="text-2xl font-bold mb-2">الخطة العائلية</h3>
                        <p className="text-gray-500 mb-6">لكل أفراد أسرتك</p>
                        <p className="text-4xl font-extrabold mb-6">$40 <span className="text-base font-normal text-gray-500">/شهرياً</span></p>
                        <ul className="space-y-4 text-right mb-8 flex-grow">
                             <li className="flex items-center"><ShieldCheckIcon className="w-5 h-5 text-green-500 ml-2"/> كل مزايا الخطة المميزة</li>
                            <li className="flex items-center"><ShieldCheckIcon className="w-5 h-5 text-green-500 ml-2"/> إضافة حتى 4 أفراد من العائلة</li>
                            <li className="flex items-center"><ShieldCheckIcon className="w-5 h-5 text-green-500 ml-2"/> تقارير صحية دورية</li>
                        </ul>
                        <Link to="/register" className="w-full bg-gray-200 text-gray-800 font-bold py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors">
                            اختر الخطة
                        </Link>
                    </div>
                </div>
            </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-20">
            <div className="container mx-auto px-6">
                <h2 className="text-4xl font-bold text-center mb-12">الأسئلة الشائعة</h2>
                <FAQAccordion />
            </div>
        </section>

        {/* CTA Section */}
        <section id="cta" className="py-20 bg-primary text-white">
            <div className="container mx-auto px-6 text-center">
                <h2 className="text-4xl font-bold mb-4">هل أنت مستعد لتحسين رعايتك الصحية؟</h2>
                <p className="text-lg mb-8 max-w-2xl mx-auto">انضم إلى آلاف المستخدمين الذين يثقون في وداد لإدارة صحتهم بكل سهولة وأمان.</p>
                <Link to="/register" className="bg-white text-primary font-bold py-3 px-8 rounded-full text-lg hover:bg-gray-200 transition-colors transform hover:scale-105 inline-block">
                    ابدأ الآن مجاناً
                </Link>
            </div>
        </section>
    </div>
);

export const ArticlesPage: React.FC = () => (
    <div className="bg-gray-50 py-12">
        <div className="container mx-auto px-6">
            <h1 className="text-4xl font-bold text-center mb-2">مقالاتنا الصحية</h1>
            <p className="text-center text-gray-600 mb-10">نصائح ومعلومات من خبراء الصحة للحفاظ على صحتك وصحة عائلتك.</p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {mockArticles.map(article => (
                    <Link to={`/articles/${article.id}`} key={article.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
                        <img src={article.imageUrl} alt={article.title} className="w-full h-48 object-cover" />
                        <div className="p-6">
                            <h2 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{article.title}</h2>
                            <p className="text-gray-600 mb-4">{article.excerpt}</p>
                            <div className="text-sm text-gray-500">
                                <span>بواسطة {article.author}</span> | <span>{article.publishedDate}</span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    </div>
);

export const ArticleDetailPage: React.FC = () => {
    const { articleId } = useParams<{ articleId: string }>();
    const article = mockArticles.find(a => a.id === articleId);

    if (!article) {
        return <div className="p-8 text-center"><h1 className="text-3xl font-bold">المقال غير موجود</h1></div>;
    }

    return (
        <div className="bg-white py-12">
            <div className="container mx-auto px-6 max-w-4xl">
                <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">{article.title}</h1>
                <div className="text-gray-500 mb-6">
                    <span>بواسطة {article.author}</span> | <span>نشر في {article.publishedDate}</span>
                </div>
                <img src={article.imageUrl} alt={article.title} className="w-full h-96 object-cover rounded-lg shadow-lg mb-8" />
                <div className="prose prose-lg max-w-none text-gray-700 whitespace-pre-wrap">
                    {article.content}
                </div>
            </div>
        </div>
    );
};

// --- Modals for Doctors Page ---

const DoctorDetailModal: React.FC<{ doctor: Doctor; onClose: () => void; onBookAppointment: (doctor: Doctor) => void; }> = ({ doctor, onClose, onBookAppointment }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl m-4" onClick={e => e.stopPropagation()}>
                <div className="p-6 relative">
                    <button onClick={onClose} className="absolute top-4 left-4 text-gray-400 hover:text-gray-600">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                    <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-right">
                        <img src={doctor.avatar} alt={doctor.name} className="w-32 h-32 rounded-full mb-4 sm:ml-6 shadow-lg border-4 border-primary-light" />
                        <div className="flex-grow">
                            <h2 className="text-3xl font-bold text-primary-dark">{doctor.name}</h2>
                            <p className="text-secondary font-semibold text-lg mb-3">{doctor.specialty}</p>
                            <div className="flex justify-center sm:justify-start space-x-4 space-x-reverse text-sm text-gray-600 mb-4">
                                <span>⭐ {doctor.rating} ({doctor.reviews} مراجعة)</span>
                                <span>|</span>
                                <span>{doctor.experience} سنة خبرة</span>
                            </div>
                            <p className="text-gray-700">{doctor.bio}</p>
                        </div>
                    </div>
                    <div className="mt-6 text-center">
                        <button 
                          onClick={() => onBookAppointment(doctor)}
                          className="bg-primary text-white font-bold py-2 px-8 rounded-full hover:bg-primary-dark transition-colors"
                        >
                            حجز موعد الآن
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AppointmentModal: React.FC<{ doctor: Doctor; onClose: () => void; }> = ({ doctor, onClose }) => {
    const [step, setStep] = useState(1);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedSlot, setSelectedSlot] = useState('');

    const handleBooking = () => {
        if (!selectedDate || !selectedSlot) {
            alert('الرجاء اختيار التاريخ والوقت');
            return;
        }
        setStep(2); // Move to confirmation step
    };

    return (
         <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md m-4 p-6" onClick={e => e.stopPropagation()}>
                 <button onClick={onClose} className="absolute top-4 left-4 text-gray-400 hover:text-gray-600">
                    <CloseIcon className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-bold text-center text-primary-dark mb-4">حجز موعد مع {doctor.name}</h2>
                
                {step === 1 ? (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">1. اختر التاريخ</label>
                            <input 
                                type="date" 
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
                                min={new Date().toISOString().split("T")[0]}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">2. اختر الوقت المتاح</label>
                            <div className="grid grid-cols-3 gap-2">
                               {doctor.availability.flatMap(d => d.slots).map(slot => (
                                   <button 
                                     key={slot}
                                     onClick={() => setSelectedSlot(slot)}
                                     className={`p-2 border rounded-md text-center text-sm ${selectedSlot === slot ? 'bg-primary text-white border-primary-dark' : 'bg-gray-100 hover:bg-gray-200'}`}
                                   >
                                       {slot}
                                   </button>
                               ))}
                            </div>
                        </div>
                        <button 
                          onClick={handleBooking}
                          disabled={!selectedDate || !selectedSlot}
                          className="w-full bg-primary text-white font-bold py-3 px-4 rounded-md hover:bg-primary-dark transition-colors disabled:bg-gray-400"
                        >
                            تأكيد الحجز
                        </button>
                    </div>
                ) : (
                    <div className="text-center">
                        <ShieldCheckIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-800">تم تأكيد حجزك بنجاح!</h3>
                        <p className="text-gray-600 mt-2">
                            موعدك مع <strong>{doctor.name}</strong> في تاريخ <strong>{selectedDate}</strong> الساعة <strong>{selectedSlot}</strong>.
                        </p>
                         <p className="text-sm text-gray-500 mt-1">ستصلك رسالة تأكيد على بريدك الإلكتروني.</p>
                        <button 
                          onClick={onClose}
                          className="mt-6 w-full bg-secondary text-white font-bold py-2 px-4 rounded-md hover:bg-emerald-600 transition-colors"
                        >
                            إغلاق
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};


export const DoctorsPage: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredDoctors, setFilteredDoctors] = useState(mockDoctorsList);
    const [detailModalDoctor, setDetailModalDoctor] = useState<Doctor | null>(null);
    const [bookingModalDoctor, setBookingModalDoctor] = useState<Doctor | null>(null);

    useEffect(() => {
        const results = mockDoctorsList.filter(doctor =>
            doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredDoctors(results);
    }, [searchTerm]);

    const handleOpenBooking = (doctor: Doctor) => {
        setDetailModalDoctor(null); // Close detail modal if open
        setBookingModalDoctor(doctor);
    }

    return (
        <>
            <div className="bg-gray-50 py-12">
                <div className="container mx-auto px-6">
                    <h1 className="text-4xl font-bold text-center mb-2">ابحث عن طبيبك</h1>
                    <p className="text-center text-gray-600 mb-8">تواصل مع أفضل الأطباء والخبراء في مختلف التخصصات.</p>
                    <div className="mb-8 max-w-2xl mx-auto">
                        <input
                            type="text"
                            placeholder="ابحث بالاسم أو التخصص..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredDoctors.map(doctor => (
                            <div key={doctor.id} className="bg-white rounded-lg shadow-md p-6 text-center flex flex-col items-center transition-transform transform hover:-translate-y-1">
                                <div onClick={() => setDetailModalDoctor(doctor)} className="cursor-pointer">
                                    <img src={doctor.avatar} alt={doctor.name} className="w-24 h-24 rounded-full mb-4 shadow-lg" />
                                    <h2 className="text-xl font-bold text-primary-dark">{doctor.name}</h2>
                                    <p className="text-secondary font-semibold mb-3">{doctor.specialty}</p>
                                    <p className="text-gray-600 flex-grow mb-4">{doctor.bio.substring(0, 100)}...</p>
                                </div>
                                <button onClick={() => handleOpenBooking(doctor)} className="mt-auto bg-primary text-white font-bold py-2 px-6 rounded-full hover:bg-primary-dark transition-colors">
                                    حجز موعد
                                </button>
                            </div>
                        ))}
                    </div>
                    {filteredDoctors.length === 0 && (
                        <p className="text-center text-gray-500 mt-8">لا يوجد أطباء يطابقون بحثك.</p>
                    )}
                </div>
            </div>
            {detailModalDoctor && <DoctorDetailModal doctor={detailModalDoctor} onClose={() => setDetailModalDoctor(null)} onBookAppointment={handleOpenBooking} />}
            {bookingModalDoctor && <AppointmentModal doctor={bookingModalDoctor} onClose={() => setBookingModalDoctor(null)} />}
        </>
    );
};

export const ContactPage: React.FC = () => {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        alert(`شكراً لك، ${formData.name}! لقد تم استلام رسالتك وسنقوم بالرد قريباً.`);
        // Reset form
        setFormData({ name: '', email: '', subject: '', message: '' });
    };
    
    return (
        <div className="bg-gray-50 py-12">
            <div className="container mx-auto px-6 max-w-2xl">
                <h1 className="text-4xl font-bold text-center mb-2">تواصل معنا</h1>
                <p className="text-center text-gray-600 mb-10">هل لديك سؤال أو استفسار؟ نحن هنا للمساعدة.</p>
                <div className="bg-white p-8 rounded-lg shadow-md">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">الاسم الكامل</label>
                            <input type="text" name="name" id="name" required value={formData.name} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                            <input type="email" name="email" id="email" required value={formData.email} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                        </div>
                        <div>
                            <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">الموضوع</label>
                            <input type="text" name="subject" id="subject" required value={formData.subject} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                        </div>
                        <div>
                            <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">رسالتك</label>
                            <textarea name="message" id="message" rows={4} required value={formData.message} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"></textarea>
                        </div>
                        <div>
                            <button type="submit" className="w-full bg-primary text-white font-bold py-3 px-4 rounded-md hover:bg-primary-dark transition-colors">
                                إرسال الرسالة
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const handleLogin = (role: UserRole) => {
    // This is a mock login. In a real app, you'd have a form and API call.
    const user = { id: '1', name: `${role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()} User`, email: `${role.toLowerCase()}@wedad.com`, role, avatar: 'https://i.pravatar.cc/150' };
    login(user);
    switch (role) {
        case UserRole.PATIENT: navigate('/dashboard/patient'); break;
        case UserRole.DOCTOR: navigate('/dashboard/doctor'); break;
        case UserRole.ADMIN: navigate('/dashboard/admin'); break;
        default: navigate('/');
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
            <div>
                <h1 className="mt-6 text-center text-3xl font-extrabold text-gray-900">تسجيل الدخول إلى حسابك</h1>
                <p className="mt-2 text-center text-sm text-gray-600">لأغراض العرض، يرجى تحديد دور لتسجيل الدخول به.</p>
            </div>
            <div className="mt-8 space-y-4">
                <button onClick={() => handleLogin(UserRole.PATIENT)} className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-dark">
                    تسجيل الدخول كمريض
                </button>
                <button onClick={() => handleLogin(UserRole.DOCTOR)} className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-secondary hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600">
                    تسجيل الدخول كطبيب
                </button>
                <button onClick={() => handleLogin(UserRole.ADMIN)} className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-gray-700 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-800">
                    تسجيل الدخول كمسؤول
                </button>
            </div>
            <p className="mt-2 text-center text-sm text-gray-600">
                ليس لديك حساب؟{' '}
                <Link to="/register" className="font-medium text-primary hover:text-primary-dark">
                    أنشئ حسابًا جديدًا
                </Link>
            </p>
        </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        alert('تم إنشاء حسابك بنجاح! سيتم توجيهك لصفحة تسجيل الدخول.');
        navigate('/login');
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        إنشاء حساب جديد
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        أو{' '}
                        <Link to="/login" className="font-medium text-primary hover:text-primary-dark">
                            سجل الدخول لحسابك الحالي
                        </Link>
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        <div>
                            <label htmlFor="full-name" className="sr-only">الاسم الكامل</label>
                            <input id="full-name" name="name" type="text" required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm" placeholder="الاسم الكامل" />
                        </div>
                        <div>
                            <label htmlFor="email-address" className="sr-only">البريد الإلكتروني</label>
                            <input id="email-address" name="email" type="email" autoComplete="email" required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm" placeholder="البريد الإلكتروني" />
                        </div>
                        <div>
                            <label htmlFor="password" className="sr-only">كلمة المرور</label>
                            <input id="password" name="password" type="password" autoComplete="current-password" required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm" placeholder="كلمة المرور" />
                        </div>
                    </div>

                    <div>
                        <button type="submit" className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-dark">
                            إنشاء الحساب
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const ChatPage: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { sender: 'bot', text: 'مرحباً! أنا وداد، مساعدك الصحي. كيف يمكنني مساعدتك اليوم في هذه الشاشة الكاملة؟' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = useCallback(async () => {
        if (input.trim() === '' || isLoading) return;

        const userMessage: ChatMessage = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);
        setMessages(prev => [...prev, { sender: 'bot', text: '' }]);

        try {
            const stream = await getChatbotResponseStream(input);
            for await (const chunk of stream) {
                const chunkText = chunk.text;
                setMessages(prev => {
                    const lastMessage = prev[prev.length - 1];
                    if (lastMessage && lastMessage.sender === 'bot') {
                        return [
                            ...prev.slice(0, -1),
                            { ...lastMessage, text: lastMessage.text + chunkText }
                        ];
                    }
                    return prev;
                });
            }
        } catch (error) {
            console.error("Chatbot error:", error);
            setMessages(prev => {
                const lastMessage = prev[prev.length - 1];
                 if (lastMessage && lastMessage.sender === 'bot') {
                    return [...prev.slice(0, -1), {...lastMessage, text: 'عذراً، حدث خطأ ما. الرجاء المحاولة مرة أخرى.'}];
                 }
                 return prev;
            });
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading]);

    return (
        <div className="container mx-auto p-4 h-[calc(100vh-200px)] flex flex-col">
            <header className="bg-primary text-white p-4 flex items-center rounded-t-lg">
                <BotIcon className="w-8 h-8 ml-3" />
                <h3 className="font-bold text-lg">مساعد وداد الصحي</h3>
            </header>
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex my-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-3 rounded-lg max-w-xl ${msg.sender === 'user' ? 'bg-primary-light text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                            {msg.text || <span className="animate-pulse">...</span>}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-gray-200 bg-white rounded-b-lg">
                <div className="flex items-center">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="اكتب رسالتك هنا..."
                        className="flex-1 border border-gray-300 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                        disabled={isLoading}
                    />
                    <button onClick={handleSend} disabled={isLoading} className="mr-3 bg-primary text-white p-2 rounded-full hover:bg-primary-dark disabled:bg-gray-400">
                        <SendIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};