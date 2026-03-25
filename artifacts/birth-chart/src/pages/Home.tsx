import React, { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, MapPin, Calendar, Clock, User, ArrowRight } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { useCalculateChart, birthChartFormSchema, type BirthChartFormData } from '@/hooks/use-birthchart';
import { SignCard } from '@/components/SignCard';
import { ChartWheel } from '@/components/ChartWheel';
import { CityAutocomplete, type CityResult } from '@/components/CityAutocomplete';

export default function Home() {
  const resultsRef = useRef<HTMLDivElement>(null);
  const { mutate: calculateChart, data: chartResults, isPending, error } = useCalculateChart();

  const form = useForm<BirthChartFormData>({
    resolver: zodResolver(birthChartFormSchema),
    defaultValues: {
      name: '',
      city: '',
      lat: undefined,
      lon: undefined,
      month: '',
      day: '',
      year: '',
      hour: '',
      minute: '',
      ampm: 'AM',
    },
  });

  const handleCitySelect = (result: CityResult) => {
    form.setValue('city', result.city || result.displayName, { shouldValidate: true });
    form.setValue('lat', result.lat);
    form.setValue('lon', result.lon);
  };

  const onSubmit = (data: BirthChartFormData) => {
    calculateChart(data, {
      onSuccess: () => {
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    });
  };

  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
  const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
  const minutes = Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0'));

  return (
    <div className="min-h-screen relative overflow-hidden bg-background">
      {/* Background Image Layer */}
      <div 
        className="fixed inset-0 z-0 opacity-40 bg-cover bg-center"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/cosmic-bg.png)` }}
      />
      
      <main className="relative z-10 container mx-auto px-4 py-12 md:py-20 lg:px-8 max-w-7xl flex flex-col items-center">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12 max-w-2xl mx-auto"
        >
          <img 
            src={`${import.meta.env.BASE_URL}images/mystic-ornament.png`} 
            alt="Ornament" 
            className="w-16 h-16 mx-auto mb-6 opacity-80"
          />
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-medium tracking-tight text-foreground mb-4">
            Free Birth Chart Calculator
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground font-light">
            Discover your Sun, Moon, and Rising signs by calculating your exact astrological placements.
          </p>
        </motion.div>

        {/* Form Container */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-3xl bg-white/80 backdrop-blur-md rounded-3xl p-6 md:p-10 shadow-xl border border-white/50 mb-16"
        >
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Name */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="text-foreground/80 flex items-center gap-2 mb-2">
                        <User className="w-4 h-4" /> Your Name
                      </Label>
                      <FormControl>
                        <Input placeholder="Enter your full name" className="h-12 bg-white/50 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* City — Autocomplete */}
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <Label className="text-foreground/80 flex items-center gap-2 mb-2">
                        <MapPin className="w-4 h-4" /> Birth City
                      </Label>
                      <FormControl>
                        <CityAutocomplete
                          value={field.value}
                          onChange={(val) => {
                            field.onChange(val);
                            // Clear saved coordinates if user edits manually
                            form.setValue('lat', undefined);
                            form.setValue('lon', undefined);
                          }}
                          onSelect={handleCitySelect}
                          error={fieldState.error?.message}
                        />
                      </FormControl>
                      <p className="text-xs text-muted-foreground/70 ml-1">Type to search — select a suggestion for best accuracy.</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Date */}
                <div className="space-y-3">
                  <Label className="text-foreground/80 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Birth Date
                  </Label>
                  <div className="grid grid-cols-3 gap-3">
                    <FormField
                      control={form.control}
                      name="month"
                      render={({ field }) => (
                        <FormItem>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-white/50 rounded-xl"><SelectValue placeholder="Month" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {months.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="day"
                      render={({ field }) => (
                        <FormItem>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-white/50 rounded-xl"><SelectValue placeholder="Day" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="year"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input placeholder="Year" type="number" maxLength={4} className="h-12 bg-white/50 rounded-xl text-center" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Time */}
                <div className="space-y-3">
                  <Label className="text-foreground/80 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Birth Time
                  </Label>
                  <div className="grid grid-cols-3 gap-3">
                    <FormField
                      control={form.control}
                      name="hour"
                      render={({ field }) => (
                        <FormItem>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-white/50 rounded-xl"><SelectValue placeholder="Hour" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {hours.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="minute"
                      render={({ field }) => (
                        <FormItem>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-white/50 rounded-xl"><SelectValue placeholder="Min" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {minutes.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="ampm"
                      render={({ field }) => (
                        <FormItem>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-white/50 rounded-xl"><SelectValue placeholder="AM/PM" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="AM">AM</SelectItem>
                              <SelectItem value="PM">PM</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="bg-destructive/5 border-destructive/20 text-destructive">
                  <AlertDescription>{error.message}</AlertDescription>
                </Alert>
              )}

              <div className="pt-4">
                <Button 
                  type="submit" 
                  size="lg" 
                  disabled={isPending}
                  className="w-full h-14 rounded-2xl text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Calculating the Cosmos...
                    </>
                  ) : (
                    <>
                      Get Your Free Report <ArrowRight className="ml-2 w-5 h-5" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </motion.div>

        {/* Results Section */}
        <AnimatePresence>
          {chartResults && (
            <motion.div 
              ref={resultsRef}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-6xl mt-8 pt-8 border-t border-border/50"
            >
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-3">
                  {chartResults.name}'s Cosmic Blueprint
                </h2>
                <p className="text-muted-foreground">Your core astrological makeup</p>
              </div>

              {chartResults.chartData && (
                 <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.3 }}
                 >
                   <ChartWheel data={chartResults.chartData} />
                 </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mt-12">
                <SignCard 
                  title="Your Core Self" 
                  type="Sun" 
                  data={chartResults.sun} 
                  delay={0.2}
                />
                <SignCard 
                  title="Your Inner World" 
                  type="Moon" 
                  data={chartResults.moon} 
                  delay={0.4}
                />
                <SignCard 
                  title="Your Outer Mask" 
                  type="Rising" 
                  data={chartResults.rising} 
                  delay={0.6}
                />
              </div>
              
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
