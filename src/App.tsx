import React, { useState, useEffect } from 'react';
import Menu from './components/Menu';
import Admin from './components/Admin';
import Footer from './components/Footer';
import { db, handleFirestoreError, OperationType } from './firebase';
import { doc, onSnapshot, setDoc, getDocs, collection, query, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { Settings } from './types';
import { Toaster, toast } from 'sonner';

import { DEFAULT_LOGO, DEFAULT_BACKGROUND, INITIAL_PRODUCTS, INITIAL_CATEGORIES } from './constants';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    logo: DEFAULT_LOGO,
    primaryColor: '#865d39',
    whatsappNumber: '',
    whatsappCountryCode: '+1',
    slug: 'easy-beauty',
    brandName: 'CRIS GASPARRE',
    slogan: 'Estética Avançada',
    welcomeSlogan: 'Escolha sua experiência',
    hairSlogan: 'Define your style',
    makeupSlogan: 'Enhance your beauty',
    nailsSlogan: 'Perfect your touch',
    spaSlogan: 'Relax and rejuvenate',
    clinicSlogan: 'Professional care for you',
    aestheticSlogan: 'Advanced beauty treatments',
    whatsappClosingMessage: 'Your moment of care is almost set. Thank you for choosing Easy Beauty. Please wait while we review your request—we’ll reach out soon for the final confirmation.',
    whatsappPostAtendimentoMessage: 'Thank you for choosing us! We hope you loved your experience. See you soon!',
    backgroundImage: DEFAULT_BACKGROUND,
    glassColor: 'rgba(255, 255, 255, 0.4)',
    showHair: true,
    showMakeup: true,
    showNails: true,
    showSpa: false,
    showClinic: false,
    showAesthetic: false,
    textColor: '#000000',
    language: 'en',
    currency: 'USD',
    checkoutTitle: 'Just one last step',
    infoBlock1Title: 'Your data is safe with us. We use this info',
    infoBlock2Title: 'Almost there! After filling this out, our team'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleNavigation = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      if (path === '/admin' || hash === '#/admin' || hash === '#admin') {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    };

    handleNavigation();
    window.addEventListener('popstate', handleNavigation);
    window.addEventListener('hashchange', handleNavigation);

    // Timeout de 10 segundos para o loading
    const loadingTimeout = setTimeout(() => {
      if (loading) {
        console.warn("Loading timeout: Firebase connection taking too long.");
        setLoading(false);
      }
    }, 10000);

    const unsub = onSnapshot(doc(db, 'configuracoes', 'geral'), async (docSnap) => {
      clearTimeout(loadingTimeout);
      if (docSnap.exists()) {
        const data = docSnap.data() as Settings;
        setSettings(data);
        setLoading(false);

        if (data.brandName) {
          document.title = data.brandName;
        }

        const themeColorMeta = document.getElementById('theme-color');
        if (themeColorMeta) {
          themeColorMeta.setAttribute('content', data.primaryColor || '#865d39');
        }

        const glassColor = data.glassColor || 'rgba(255, 255, 255, 0.4)';
        const finalGlassColor = (glassColor.startsWith('#') && glassColor.length === 7) 
          ? `${glassColor}66` 
          : glassColor;
        document.documentElement.style.setProperty('--glass-color', finalGlassColor);

        if (data.textColor) {
          document.documentElement.style.setProperty('--text-color', data.textColor);
        }
      } else {
        // Se as configurações não existem (Firebase novo), vamos semear o banco com cautela
        try {
          console.log("Configurações não encontradas, semeando dados iniciais...");
          await setDoc(doc(db, 'configuracoes', 'geral'), settings);
          
          const catSnap = await getDocs(collection(db, 'categorias'));
          if (catSnap.empty && INITIAL_CATEGORIES.length > 0) {
            for (const cat of INITIAL_CATEGORIES) {
              await setDoc(doc(collection(db, 'categorias'), cat.id), cat);
            }
          }

          const prodSnap = await getDocs(collection(db, 'produtos'));
          if (prodSnap.empty && INITIAL_PRODUCTS.length > 0) {
            for (const prod of INITIAL_PRODUCTS) {
              await setDoc(doc(collection(db, 'produtos')), prod);
            }
          }
        } catch (error) {
          console.error("Erro crítico ao semear banco de dados:", error);
        } finally {
          setLoading(false);
        }
      }
    }, (error) => {
      console.error("Erro na conexão com Firebase:", error);
      clearTimeout(loadingTimeout);
      setLoading(false);
      handleFirestoreError(error, OperationType.GET, 'configuracoes/geral');
    });

    return () => {
      unsub();
      clearTimeout(loadingTimeout);
      window.removeEventListener('popstate', handleNavigation);
      window.removeEventListener('hashchange', handleNavigation);
    };
  }, []);

  useEffect(() => {
    const seedTestData = async () => {
      const isSeeded = localStorage.getItem('easyBeauty_seeded_v2');
      if (isSeeded) return;

      try {
        console.log("Seeding test data...");
        // Find or create 'Cabelo' category
        const catQuery = query(collection(db, 'categorias'), where('department', '==', 'hair'));
        const catSnap = await getDocs(catQuery);
        let categoryId = "";
        
        if (!catSnap.empty) {
          categoryId = catSnap.docs[0].id;
        } else {
          const newCat = await addDoc(collection(db, 'categorias'), {
            title: 'Serviços de Cabelo',
            order: 0,
            department: 'hair'
          });
          categoryId = newCat.id;
        }

        const products = [
          {
            title: 'Morena Iluminada',
            description: 'Técnica para iluminar os fios mantendo a base natural, com degradê suave e brilho intenso.',
            price: 350,
            priceType: 'starting',
            duration: 180,
            department: 'hair',
            image: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?q=80&w=640',
            categoryId,
            isActive: true,
            gender: 'feminino'
          },
          {
            title: 'Corte Feminino',
            description: 'Corte personalizado seguindo o visagismo para valorizar seu rosto e estilo.',
            price: 120,
            priceType: 'fixed',
            duration: 45,
            department: 'hair',
            image: 'https://images.unsplash.com/photo-1522337660859-02fbefad4740?q=80&w=640',
            categoryId,
            isActive: true,
            gender: 'feminino'
          },
          {
            title: 'Hidratação Profunda',
            description: 'Tratamento de reposição hídrica para devolver maciez e vitalidade aos cabelos ressecados.',
            price: 80,
            priceType: 'fixed',
            duration: 60,
            department: 'hair',
            image: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?q=80&w=640',
            categoryId,
            isActive: true,
            gender: 'feminino'
          }
        ];

        const productDocs: any[] = [];
        for (const p of products) {
          const pQuery = query(collection(db, 'produtos'), where('title', '==', p.title));
          const pSnap = await getDocs(pQuery);
          if (pSnap.empty) {
            const docRef = await addDoc(collection(db, 'produtos'), p);
            productDocs.push({ id: docRef.id, ...p });
          } else {
            productDocs.push({ id: pSnap.docs[0].id, ...pSnap.docs[0].data() });
          }
        }

        const orders = [
          {
            customerName: 'Maria Silva',
            phone: '(11) 98765-4321',
            email: 'maria.silva@email.com',
            status: 'pending',
            items: [
              {
                title: productDocs[0].title,
                quantity: 1,
                price: 350,
                priceType: productDocs[0].priceType || 'starting',
                duration: 180,
                department: 'hair',
                appointmentDate: '2026-04-22',
                appointmentTime: '09:00'
              }
            ],
            total: 350,
            createdAt: serverTimestamp(),
            appointmentDate: '2026-04-22',
            appointmentTime: '09:00',
            orderLanguage: 'pt'
          },
          {
            customerName: 'Ana Oliveira',
            phone: '(11) 99988-7766',
            email: 'ana.oli@email.com',
            status: 'pending',
            items: [
              {
                title: productDocs[1].title,
                quantity: 1,
                price: 120,
                priceType: productDocs[1].priceType || 'fixed',
                duration: 45,
                department: 'hair',
                appointmentDate: '2026-04-22',
                appointmentTime: '13:00'
              }
            ],
            total: 120,
            createdAt: serverTimestamp(),
            appointmentDate: '2026-04-22',
            appointmentTime: '13:00',
            orderLanguage: 'pt'
          }
        ];

        for (const o of orders) {
          const oQuery = query(collection(db, 'pedidos'), where('customerName', '==', o.customerName));
          const oSnap = await getDocs(oQuery);
          if (oSnap.empty) {
            await addDoc(collection(db, 'pedidos'), o);
          }
        }

        localStorage.setItem('easyBeauty_seeded_v2', 'true');
        console.log("Seeding complete!");
      } catch (err) {
        console.error("Error seeding test data:", err);
      }
    };

    seedTestData();
  }, []);

  const glassColor = settings?.glassColor || 'rgba(255, 255, 255, 0.4)';
  const finalGlassColor = (glassColor.startsWith('#') && glassColor.length === 7) 
    ? `${glassColor}66` 
    : glassColor;

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#ffffff]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: settings?.primaryColor || '#865d39', borderTopColor: 'transparent' }} />
          <p className="text-[#4b5563] font-medium animate-pulse">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <Toaster position="top-center" richColors />
      <div 
        className="fixed inset-0 z-[-2] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url("${settings?.backgroundImage || 'https://i.ibb.co/X0vYy7L/cakes.png'}")` }}
      />
      
      <div 
        className="fixed inset-0 z-[-1] pointer-events-none" 
        style={{ 
          backgroundColor: finalGlassColor,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)'
        }}
      />

      <div className="relative z-0 flex flex-col min-h-screen">
        {isAdmin && (
          <div className="fixed top-0 left-0 z-[100] bg-black text-white text-[10px] px-2 py-1 font-bold uppercase tracking-widest opacity-50 pointer-events-none">
            Admin Mode Active
          </div>
        )}
        {isAdmin ? (
          <Admin settings={settings} setSettings={setSettings} setIsAdmin={setIsAdmin} />
        ) : (
          <Menu settings={settings} />
        )}
        <Footer />
      </div>
    </div>
  );
}
