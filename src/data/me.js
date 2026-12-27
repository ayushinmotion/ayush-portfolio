// The cards of the strip on Me, in order; the first, the clip, is in the middle whenever Me is
// opened (user), the last to its left. Files are images/me/<id>.webp, made by scripts/make-me-photos.mjs. Pictures from the same
// day or place are kept apart. `shape` is a card's width over its
// height, for one that would lose too much at 16:9 (user). `still` stands in for a moving one under reduced motion.
export const ME = [
  { id: 'animation', still: 'animation-still', alt: 'A childlike drawing of a small figure dragged along with the mouse, titled “animation is my pasion”' },
  { id: 'hills', alt: 'Ayush leaning on a railing above green hills' },
  { id: 'blue-green', shape: 1, alt: 'Ayush in a cap and sunglasses with tongue out, in blue and green' },
  { id: 'riverside', alt: 'Ayush and a friend looking out over the water' },
  { id: 'noodles', alt: 'Ayush eating noodles, looking into the camera' },
  { id: 'portrait', shape: 1, alt: 'Portrait of Ayush' },
  { id: 'crime-master', shape: 1024 / 1315, alt: 'Film poster “Crime Master Motion”: Ayush with a sombrero, sunglasses and a large false moustache' },
  { id: 'playing-field', alt: 'Ayush smiling in a navy shirt, trees and tall buildings behind' },
  { id: 'workshop', alt: 'Ayush laughing in a white T-shirt' },
  { id: 'flower', shape: 2161 / 3843, alt: 'Ayush holding up a yellow flower, half hiding the face' },
  { id: 'window', shape: 2935 / 3914, alt: 'Ayush by a window, in black and white' },
  { id: 'rooftop', alt: 'Ayush and a friend on a rooftop above the city' },
  { id: 'motorbike', shape: 3 / 4, alt: 'Ayush in a helmet on a black motorbike under street lights at night' },
  { id: 'balcony', alt: 'Ayush in profile on a balcony' },
  { id: 'cold-coffee', shape: .92, alt: 'Ayush drinking cold coffee through a straw, looking up' },
  { id: 'beach-shells', alt: 'Ayush crouching on a beach, looking at shells in one hand' },
  { id: 'street', alt: 'Ayush on a path under trees, in black and white' },
  { id: 'shoes', alt: 'Two pairs of trainers with checked socks' },
  { id: 'mist', alt: 'Ayush smiling in front of misty mountains' },
  { id: 'night', alt: 'Ayush at night, head resting on one hand' },
  { id: 'pink-room', alt: 'Ayush smiling in a room of pink steps and mirror balls' },
  { id: 'suit', shape: 1, alt: 'Ayush in a grey double-breasted suit, one hand in the hair' },
]
