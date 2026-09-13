import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import ProductItem from "../components/ProductItem";

const Collection = () => {

  const { products, search, showSearch } = useContext(ShopContext);
  const [filterProducts, setFilterProducts] = useState([]);
  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  // State for sorting
  const [sortType, setSortType] = useState("relevant");


  // Category filter function
  const toggleCategory = (e) => {
    if (category.includes(e.target.value)) {
      setCategory(prev => prev.filter(item => item !== e.target.value));
    } else {
      setCategory(prev => [...prev, e.target.value]);
    }
  };


  // Type filter function
  const toggleSubCategory = (e) => {
    if (subCategory.includes(e.target.value)) {
      setSubCategory(prev => prev.filter(item => item !== e.target.value));
    } else {
      setSubCategory(prev => [...prev, e.target.value]);
    }
  };


  // Apply filter
  const applyFilter = () => {

    let productsCopy = products.slice();

    if(showSearch && search){
      productsCopy = productsCopy.filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category.length > 0) {
      productsCopy = productsCopy.filter(item =>
        category.includes(item.category)
      );
    }

    if (subCategory.length > 0) {
      productsCopy = productsCopy.filter(item =>
        subCategory.includes(item.subCategory)
      );
    }

    setFilterProducts(productsCopy);

};
  // Sort function
const sortProduct = () => {

  let fpCopy = filterProducts.slice();

  switch (sortType) {

    case "low-high":
      setFilterProducts(fpCopy.sort((a, b) => a.price - b.price));
      break;

    case "high-low":
      setFilterProducts(fpCopy.sort((a, b) => b.price - a.price));
      break;

    default:
      applyFilter();
      break;
  }
};
  // Load products
  useEffect(() => {
    setFilterProducts(products);
  }, [products]);

  // Run filter
  useEffect(() => {
     applyFilter();
  }, [category, subCategory, products,search,showSearch]);
  // Run sorting
  useEffect(() => {
   sortProduct();
  }, [sortType]);
  return (
    <div className="flex flex-col sm:flex-row gap-1 sm:gap-10 pt-10 border-t">


      {/* Filter Section */}
      <div className="min-w-60">

        <p className="my-2 text-xl">
          FILTERS
        </p>


        {/* Category Filter */}
        <div className="border border-gray-300 pl-5 py-3 mt-6">

          <p className="mb-3 text-sm font-medium">
            CATEGORIES
          </p>

          <div className="flex flex-col gap-2 text-sm text-gray-700">

            {/* Men Category */}
            <p><input onChange={toggleCategory} value="Men" className="w-3" type="checkbox" /> Men</p>

            {/* Women Category */}
            <p><input onChange={toggleCategory} value="Women" className="w-3" type="checkbox" /> Women</p>

            {/* Kids Category */}
            <p><input onChange={toggleCategory} value="Kids" className="w-3" type="checkbox" /> Kids</p>

          </div>

        </div>



        {/* Type Filter */}
        <div className="border border-gray-300 pl-5 py-3 my-5">

          <p className="mb-3 text-sm font-medium">
            TYPE
          </p>


          <div className="flex flex-col gap-2 text-sm text-gray-700">

            {/* Topwear Type */}
            <p><input onChange={toggleSubCategory} value="Topwear" className="w-3" type="checkbox" /> Topwear</p>

            {/* Bottomwear Type */}
            <p><input onChange={toggleSubCategory} value="Bottomwear" className="w-3" type="checkbox" /> Bottomwear</p>

            {/* Winterwear Type */}
            <p><input onChange={toggleSubCategory} value="Winterwear" className="w-3" type="checkbox" /> Winterwear</p>

            {/* Ethnic Type */}
            <p><input onChange={toggleSubCategory} value="Ethnic" className="w-3" type="checkbox" /> Ethnic</p>

            {/* Dress Type */}
            <p><input onChange={toggleSubCategory} value="Dress" className="w-3" type="checkbox" /> Dress</p>

            {/* Accessories Type */}
            <p><input onChange={toggleSubCategory} value="Accessories" className="w-3" type="checkbox" /> Accessories</p>

          </div>

        </div>

      </div>



      {/* Product Section */}
      <div className="flex-1">

        <div className="flex justify-between text-base sm:text-2xl mb-4">

          {/* Title */}
          <Title text1="ALL" text2="COLLECTIONS" />


          {/* Sort */}
          <select
             onChange={(e) => setSortType(e.target.value)}
             className="border-2 border-gray-300 text-sm px-2"
          >
             <option value="relevant">Sort by: Relevant</option>
             <option value="low-high">Sort by: Low to High</option>
             <option value="high-low">Sort by: High to Low</option>
          </select>

        </div>



        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-6">

          {
            filterProducts.map((item,index) => (
              <ProductItem
                key={index}
                id={item._id}
                image={item.image}
                name={item.name}
                price={item.price}
              />
            ))
          }

        </div>

      </div>


    </div>
  );
};

export default Collection;